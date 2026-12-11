"""Build the Philippine address lists used by the sign-up form and the API.

Source: PSGC (Philippine Standard Geographic Code, Philippine Statistics Authority) via the
psgc.cloud API. Run from the workspace root:

    python marketing-site/scripts/build-ph-address.py --fetch RAW_DIR   # download, then build
    python marketing-site/scripts/build-ph-address.py RAW_DIR           # build from a previous download

Writes:
    marketing-site/public/ph-address/index.json            provinces -> cities/municipalities (+ postal code)
    marketing-site/public/ph-address/barangays/{slug}.json city code -> barangay names, one file per province
    api/data/ph-address.json                               province -> city -> barangays, for validation
"""
from __future__ import annotations

import json
import re
import sys
import time
import unicodedata
import urllib.request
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
    return re.sub(r"\s+", " ", name).strip()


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
            seen.add(b["code"])  # big cities appear in both their own and their province's download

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
        (web / "barangays" / f"{slug}.json").write_text(json.dumps(brgy, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        api[prov] = {t["name"]: sorted(t["barangays"], key=str.lower) for _, t in towns}
    meta = {"source": "PSGC (Philippine Statistics Authority) via psgc.cloud", "built": time.strftime("%Y-%m-%d")}
    (web / "index.json").write_text(json.dumps({**meta, "provinces": index}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    data = ROOT / "api" / "data"
    data.mkdir(exist_ok=True)
    (data / "ph-address.json").write_text(json.dumps({**meta, "provinces": api}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(index)} provinces, {sum(len(p['cities']) for p in index)} cities/municipalities, {len(seen)} barangays")


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    if args[0] == "--fetch":
        fetch(Path(args[1]))
        args = args[1:]
    build(Path(args[0]))
