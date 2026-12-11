"""Build the Philippine address lists used by the sign-up form and the API.

Sources: PSGC (Philippine Standard Geographic Code, Philippine Statistics Authority) via the
psgc.cloud API for places; GeoNames postal codes (CC BY 4.0, https://www.geonames.org) for postal
codes, with PSGC's own zip as a fallback. Run from the workspace root:

    python marketing-site/scripts/build-ph-address.py --fetch RAW_DIR   # download, then build
    python marketing-site/scripts/build-ph-address.py RAW_DIR           # build from a previous download

Writes:
    marketing-site/public/ph-address/index.json            provinces -> cities/municipalities (+ postal code)
    marketing-site/public/ph-address/barangays/{slug}.json {"barangays": city code -> names,
                                                            "zips": city code -> {barangay: postal code}}
                                                           (zips only where a barangay's code differs)
    api/data/ph-address.json                               province -> city -> barangays, for validation
"""
from __future__ import annotations

import json
import re
import sys
import time
import unicodedata
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

API = "https://psgc.cloud/api"
ROOT = Path(__file__).resolve().parents[2]
NCR = "13"
METRO_MANILA = "Metro Manila"

# PSGC files highly urbanised and independent cities outside any province code. Attach each to the
# province it sits in, so owners find e.g. Cebu City under Cebu. Keyed by the city's 10-digit code.
CITY_PROVINCE = {
    "0330100000": "Pampanga",           # Angeles
    "0331400000": "Zambales",           # Olongapo
    "0431200000": "Quezon",             # Lucena
    "1731500000": "Palawan",            # Puerto Princesa
    "0631000000": "Iloilo",             # Iloilo City
    "0630200000": "Negros Occidental",  # Bacolod
    "0730600000": "Cebu",               # Cebu City
    "0731100000": "Cebu",               # Lapu-Lapu
    "0731300000": "Cebu",               # Mandaue
    "0831600000": "Leyte",              # Tacloban
    "0931700000": "Zamboanga del Sur",  # Zamboanga City
    "0990101000": "Basilan",            # Isabela City
    "1030900000": "Lanao del Norte",    # Iligan
    "1030500000": "Misamis Oriental",   # Cagayan de Oro
    "1130700000": "Davao del Sur",      # Davao City
    "1230800000": "South Cotabato",     # General Santos
    "1430300000": "Benguet",            # Baguio
    "1630400000": "Agusan del Norte",   # Butuan
}
# BARMM Special Geographic Area clusters lie inside Cotabato province.
SGU_PROVINCE = "Cotabato"

GEONAMES_ZIP = "https://download.geonames.org/export/zip/PH.zip"
# Metro Manila: main post office code and the PHLPost code range for each city. GeoNames lists NCR by
# locality, so a barangay whose name matches a locality inside its city's range gets that code.
NCR_ZIPS = {
    "City of Manila": ("1000", 1000, 1099), "Quezon City": ("1100", 1100, 1199), "City of Makati": ("1200", 1200, 1299),
    "Pasay City": ("1300", 1300, 1399), "City of Caloocan": ("1400", 1400, 1439), "City of Valenzuela": ("1440", 1440, 1469),
    "City of Malabon": ("1470", 1470, 1484), "City of Navotas": ("1485", 1485, 1499), "City of San Juan": ("1500", 1500, 1549),
    "City of Mandaluyong": ("1550", 1550, 1599), "City of Pasig": ("1600", 1600, 1619), "Pateros": ("1620", 1620, 1629),
    "City of Taguig": ("1630", 1630, 1649), "City of Parañaque": ("1700", 1700, 1739), "City of Las Piñas": ("1740", 1740, 1769),
    "City of Muntinlupa": ("1770", 1770, 1799), "City of Marikina": ("1800", 1800, 1899),
}
# Manila's barangays are numbered; their postal code follows the district (PSGC sub-municipality code).
MANILA_DISTRICT_ZIPS = {
    "1380601": "1012", "1380602": "1006", "1380603": "1001", "1380604": "1010", "1380605": "1003", "1380606": "1008", "1380607": "1005",
    "1380608": "1000", "1380609": "1002", "1380610": "1004", "1380611": "1007", "1380612": "1011", "1380613": "1018", "1380614": "1009",
}


def place_key(name: str) -> str:
    """Loose key for matching place names across sources (accents, "City of", Sto./Sta., brackets)."""
    # GeoNames' PH file has U+FFFD where an n-tilde should be.
    s = unicodedata.normalize("NFKD", name.replace("\ufffd", "n")).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\(.*?\)", " ", s).strip()
    s = re.sub(r"^(province of|city of|island garden city of)\s+", "", s)
    s = re.sub(r"\bsto\.?\s", "santo ", s)
    s = re.sub(r"\bsta\.?\s", "santa ", s)
    s = re.sub(r"\bgen\.?\s", "general ", s)
    s = re.sub(r"\b(uno|dos|tres)\b", lambda m: {"uno": "1", "dos": "2", "tres": "3"}[m.group(1)], s)
    s = re.sub(r"\s+city$", "", s.strip())
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def load_geonames(raw: Path) -> list[list[str]]:
    f = raw / "geonames" / "PH.txt"
    if not f.exists():
        raise SystemExit(f"Missing {f}; run with --fetch.")
    return [line.split("\t") for line in f.read_text(encoding="utf-8").splitlines() if line]


def fetch(raw: Path) -> None:
    raw.mkdir(parents=True, exist_ok=True)
    (raw / "brgy").mkdir(exist_ok=True)

    def get(url: str) -> bytes:
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "ph-address-build/1.0"})
                data = urllib.request.urlopen(req, timeout=90).read()
                json.loads(data)
                return data
            except Exception:
                if attempt == 2:
                    raise
                time.sleep(2)
        raise RuntimeError(url)

    (raw / "geonames").mkdir(exist_ok=True)
    req = urllib.request.Request(GEONAMES_ZIP, headers={"User-Agent": "ph-address-build/1.0"})
    (raw / "geonames" / "PH.zip").write_bytes(urllib.request.urlopen(req, timeout=90).read())
    with zipfile.ZipFile(raw / "geonames" / "PH.zip") as z:
        (raw / "geonames" / "PH.txt").write_bytes(z.read("PH.txt"))
    for name in ("provinces", "cities-municipalities"):
        (raw / f"{name}.json").write_bytes(get(f"{API}/{name}"))
    provinces = json.loads((raw / "provinces.json").read_text(encoding="utf-8"))
    cities = json.loads((raw / "cities-municipalities.json").read_text(encoding="utf-8"))
    prefixes = {p["code"][:5] for p in provinces}
    jobs = [("provinces", p["code"]) for p in provinces] + [("cities-municipalities", c["code"]) for c in cities if c["code"][:5] not in prefixes]
    for kind, code in jobs:
        (raw / "brgy" / f"{kind[0]}-{code}.json").write_bytes(get(f"{API}/{kind}/{code}/barangays"))
        time.sleep(0.2)


def slugify(name: str) -> str:
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def clean(name: str) -> str:
    # psgc.cloud returns some names double-encoded ("PeÃ±arrubia"); decode those back to UTF-8.
    if "Ã" in name or "Â" in name:
        try:
            name = name.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
    return unicodedata.normalize("NFC", re.sub(r"\s+", " ", name).strip())


def build(raw: Path) -> None:
    provinces = json.loads((raw / "provinces.json").read_text(encoding="utf-8"))
    cities = json.loads((raw / "cities-municipalities.json").read_text(encoding="utf-8"))
    by_prefix = {p["code"][:5]: clean(p["name"]) for p in provinces}

    # city code -> (province name, display city code). Manila's sub-municipal districts fold into Manila.
    owner: dict[str, tuple[str, str]] = {}
    out: dict[str, dict[str, dict]] = {name: {} for name in by_prefix.values()}
    out[METRO_MANILA] = {}
    manila = next(c["code"] for c in cities if c["name"] == "City of Manila")
    for c in cities:
        code, kind = c["code"], c.get("type")
        if code[:5] in by_prefix:
            prov = by_prefix[code[:5]]
        elif code[:2] == NCR:
            prov = METRO_MANILA
        elif kind == "SGU":
            prov = SGU_PROVINCE
        elif code in CITY_PROVINCE:
            prov = CITY_PROVINCE[code]
        else:
            raise SystemExit(f"No province for {c['name']} ({code}); add it to CITY_PROVINCE.")
        if kind == "SubMun":
            owner[code[:7]] = (prov, manila)
            continue
        name = clean(c["name"])
        if kind == "SGU":
            name = f"Special Geographic Area - {name}"
        owner[code[:7]] = (prov, code)
        out[prov][code] = {"name": name, "zip": (c.get("zip_code") or "").strip(), "barangays": set()}

    seen: set[str] = set()
    for f in sorted((raw / "brgy").glob("*.json")):
        for b in json.loads(f.read_text(encoding="utf-8")):
            hit = owner.get(b["code"][:7])
            if hit is None:
                raise SystemExit(f"Barangay {b['name']} ({b['code']}) has no city.")
            prov, city = hit
            out[prov][city]["barangays"].add(clean(b["name"]))
            if city == manila and b["code"][:7] in MANILA_DISTRICT_ZIPS:
                out[prov][city].setdefault("bzip", {})[clean(b["name"])] = MANILA_DISTRICT_ZIPS[b["code"][:7]]
            seen.add(b["code"])  # big cities appear in both their own and their province's download

    # Postal codes: GeoNames by province and town, then by a town name unique in the country, then PSGC.
    geo = load_geonames(raw)
    by_prov: dict[str, dict[str, set[str]]] = defaultdict(lambda: defaultdict(set))
    by_name: dict[str, set[str]] = defaultdict(set)
    ncr_places: dict[str, set[str]] = defaultdict(set)
    for row in geo:
        code, place, prov_name = row[1], row[2], row[5]
        by_prov[place_key(prov_name)][place_key(place)].add(code)
        by_name[place_key(place)].add(code)
        if row[4] == "NCR":
            # Localities such as "San Roque - Calumpang" or "Bule/Cupang" name several barangays.
            for part in re.split(r"\s+-\s+|/|&|,", place):
                ncr_places[place_key(part)].add(code)
    sources = {"geonames": 0, "psgc": 0, "none": 0}
    for prov, towns in out.items():
        for t in towns.values():
            ncr = {place_key(k): v for k, v in NCR_ZIPS.items()}.get(place_key(t["name"])) if prov == METRO_MANILA else None
            if ncr:
                main, lo, hi = ncr
                t["zip"] = main
                sources["geonames"] += 1
                bz = t.setdefault("bzip", {})
                for b in t["barangays"]:
                    codes = sorted(c for c in ncr_places.get(place_key(b), ()) if lo <= int(c) <= hi)
                    if len(codes) == 1 and b not in bz:
                        bz[b] = codes[0]
                t["bzip"] = {b: z for b, z in bz.items() if z != main}
                continue
            codes = by_prov.get(place_key(prov), {}).get(place_key(t["name"]))
            if not codes and len(by_name.get(place_key(t["name"]), ())) == 1:
                codes = by_name[place_key(t["name"])]
            if codes and len(codes) == 1:
                t["zip"] = next(iter(codes))
                sources["geonames"] += 1
            elif t["zip"]:
                sources["psgc"] += 1
            else:
                sources["none"] += 1

    web = ROOT / "marketing-site" / "public" / "ph-address"
    (web / "barangays").mkdir(parents=True, exist_ok=True)
    for old in (web / "barangays").glob("*.json"):
        old.unlink()
    index = []
    api: dict[str, dict[str, list[str]]] = {}
    for prov in sorted(out):
        towns = sorted(out[prov].items(), key=lambda kv: kv[1]["name"].lower())
        slug = slugify(prov)
        index.append({"name": prov, "slug": slug, "cities": [{"code": code, "name": t["name"], "zip": t["zip"]} for code, t in towns]})
        brgy = {code: sorted(t["barangays"], key=str.lower) for code, t in towns}
        zips = {code: t["bzip"] for code, t in towns if t.get("bzip")}
        (web / "barangays" / f"{slug}.json").write_text(json.dumps({"barangays": brgy, "zips": zips}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        api[prov] = {t["name"]: sorted(t["barangays"], key=str.lower) for _, t in towns}
    meta = {"source": "Places: PSGC (Philippine Statistics Authority) via psgc.cloud. Postal codes: GeoNames (CC BY 4.0), PSGC fallback.", "built": time.strftime("%Y-%m-%d")}
    (web / "index.json").write_text(json.dumps({**meta, "provinces": index}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    data = ROOT / "api" / "data"
    data.mkdir(exist_ok=True)
    (data / "ph-address.json").write_text(json.dumps({**meta, "provinces": api}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"postal codes: {sources}")
    print(f"{len(index)} provinces, {sum(len(p['cities']) for p in index)} cities/municipalities, {len(seen)} barangays")


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    if args[0] == "--fetch":
        fetch(Path(args[1]))
        args = args[1:]
    build(Path(args[0]))
