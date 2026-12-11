import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

let search = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => search }));

const { RegisterForm, navigation } = await import("./RegisterForm");
const { resetPhAddressCache } = await import("@/lib/ph-address");

/** A small slice of the PSGC lists served from /ph-address. */
const ADDRESS_INDEX = {
  provinces: [
    { name: "Metro Manila", slug: "metro-manila", cities: [{ code: "1380700000", name: "City of Marikina", zip: "1800" }, { code: "1381200000", name: "City of Pasig", zip: "1600" }] },
    { name: "Pangasinan", slug: "pangasinan", cities: [{ code: "0105531000", name: "Rosales", zip: "2441" }, { code: "0105599000", name: "Nozip Town", zip: "" }] },
  ],
};
const ADDRESS_BARANGAYS: Record<string, { barangays: Record<string, string[]>; zips: Record<string, Record<string, string>> }> = {
  "metro-manila": { barangays: { "1380700000": ["Concepcion Uno", "Malanday"], "1381200000": ["Kapitolyo"] }, zips: { "1380700000": { Malanday: "1805" } } },
  pangasinan: { barangays: { "0105531000": ["Carmen East", "Carmen West"], "0105599000": ["Poblacion"] }, zips: {} },
};
let addressDown = false;
const addressFile = (url: string): Response | null => {
  if (!url.startsWith("/ph-address/")) return null;
  if (addressDown) return new Response("down", { status: 503 });
  if (url.endsWith("/index.json")) return new Response(JSON.stringify(ADDRESS_INDEX));
  const slug = /barangays\/([a-z-]+)\.json$/.exec(url)?.[1] ?? "";
  return new Response(JSON.stringify(ADDRESS_BARANGAYS[slug] ?? { barangays: {}, zips: {} }));
};

async function pick(user: ReturnType<typeof userEvent.setup>, field: string, option: string) {
  await user.click(await screen.findByRole("button", { name: new RegExp(`^${field}`) }));
  await user.click(await screen.findByRole("option", { name: option }));
}

const ok = (data: unknown, status = 200) => new Response(JSON.stringify({ success: true, data, meta: null, error: null }), { status });
const fail = (status: number, code: string, message: string, fields?: Record<string, string>) =>
  new Response(JSON.stringify({ success: false, data: null, meta: null, error: { code, message, details: fields ? { fields } : undefined } }), { status });

type Handler = (url: string, init?: RequestInit) => Response;
function mockFetch(handler: Handler) {
  const fn = vi.fn((url: string, init?: RequestInit) => Promise.resolve(addressFile(url) ?? handler(url, init)));
  vi.stubGlobal("fetch", fn);
  return fn;
}

/** Stubs the browser's location: a position, or a GeolocationPositionError code (1 = denied). */
function setGeo(result: { lat: number; lng: number } | number) {
  const getCurrentPosition = vi.fn((ok: PositionCallback, bad?: PositionErrorCallback | null) => {
    if (typeof result === "number") bad?.({ code: result, message: "" } as GeolocationPositionError);
    else ok({ coords: { latitude: result.lat, longitude: result.lng } } as GeolocationPosition);
  });
  Object.defineProperty(navigator, "geolocation", { value: { getCurrentPosition }, configurable: true });
  return getCurrentPosition;
}

const slugOk: Handler = (url) => ok({ slug: url.split("/").pop(), available: true, reason: null });

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Business name"), "Cool Breeze Aircon");
  await pick(user, "Province", "Metro Manila");
  await pick(user, "City or municipality", "City of Marikina");
  await pick(user, "Barangay", "Malanday");
  await user.type(screen.getByLabelText("First name"), "Maria");
  await user.type(screen.getByLabelText("Last name"), "Santos");
  await user.type(screen.getByLabelText("Email"), "maria@coolbreeze.test");
  await user.type(screen.getByLabelText("Mobile number"), "0917 123 4567");
  await user.type(screen.getByLabelText("Password"), "Aircon#2026Pass");
  await user.click(screen.getByRole("checkbox"));
}

beforeEach(() => {
  search = new URLSearchParams();
  addressDown = false;
  resetPhAddressCache();
  vi.unstubAllGlobals();
});

// These tests type whole sign-ups with user-event, which takes several seconds each.
describe("RegisterForm", { timeout: 15_000 }, () => {
  it("narrows city and barangay by the place above and fills the postal code", async () => {
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    expect(screen.getByRole("button", { name: /^City or municipality/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /^Barangay/ })).toBeDisabled();

    await pick(user, "Province", "Pangasinan");
    await user.click(screen.getByRole("button", { name: /^City or municipality/ }));
    expect(screen.queryByRole("option", { name: "City of Marikina" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Rosales" }));
    expect(screen.getByLabelText(/^Postal code/)).toHaveValue("2441");
    expect(screen.getByLabelText(/^Postal code/)).toHaveAttribute("readonly");
    await pick(user, "Barangay", "Carmen West");
    expect(screen.getByRole("button", { name: /^Barangay/ })).toHaveTextContent("Carmen West");

    // A different province clears the town, barangay and postal code.
    await pick(user, "Province", "Metro Manila");
    expect(screen.getByRole("button", { name: /^City or municipality/ })).toHaveTextContent("Choose your city or municipality");
    expect(screen.getByRole("button", { name: /^Barangay/ })).toBeDisabled();
    expect(screen.getByLabelText(/^Postal code/)).toHaveValue("");
  });

  it("fills the postal code from the barangay or city and lets the owner override it", async () => {
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    const postal = () => screen.getByLabelText(/^Postal code/);
    expect(postal()).toHaveAttribute("readonly");
    await pick(user, "Province", "Metro Manila");
    await pick(user, "City or municipality", "City of Marikina");
    expect(postal()).toHaveValue("1800");
    await pick(user, "Barangay", "Malanday");
    expect(postal()).toHaveValue("1805");
    await pick(user, "Barangay", "Concepcion Uno");
    expect(postal()).toHaveValue("1800");

    await user.click(screen.getByRole("button", { name: "Use a different postal code" }));
    expect(postal()).not.toHaveAttribute("readonly");
    await user.clear(postal());
    await user.type(postal(), "18a11");
    expect(postal()).toHaveValue("1811");
    // Choosing another place puts the automatic code back.
    await pick(user, "City or municipality", "City of Pasig");
    expect(postal()).toHaveValue("1600");
    expect(postal()).toHaveAttribute("readonly");
  });

  it("ticks each password rule as it is met", async () => {
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    const rules = screen.getByRole("list", { name: "Password requirements" });
    const met = () => within(rules).getAllByRole("listitem").filter((li) => li.dataset.met === "true").map((li) => li.dataset.rule);
    expect(met()).toEqual([]);
    await user.type(screen.getByLabelText("First name"), "Maria");
    await user.type(screen.getByLabelText("Password"), "maria");
    expect(met()).toEqual(["lower"]);
    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "Aircon#2026Pass");
    expect(met()).toEqual(["length", "upper", "lower", "number", "symbol", "personal"]);
    expect(screen.getByText("6 of 6 password requirements met")).toHaveAttribute("role", "status");
  });

  it("asks for the postal code when the town has none on file", async () => {
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    await pick(user, "Province", "Pangasinan");
    await pick(user, "City or municipality", "Nozip Town");
    expect(screen.getByLabelText(/^Postal code/)).not.toHaveAttribute("readonly");
    expect(screen.getByText(/do not have the postal code for this town/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Postal code/), "2400");
    expect(screen.getByLabelText(/^Postal code/)).toHaveValue("2400");
  });

  it("fills the address from the current location", async () => {
    setGeo({ lat: 14.658012, lng: 121.101 });
    const fetchFn = mockFetch((url) =>
      url.includes("/public/geo/reverse") ? ok({ province: "Metro Manila", city: "City of Marikina", barangay: "Malanday", postal_code: "1805" }) : slugOk(url),
    );
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.click(await screen.findByRole("button", { name: "Use my current location" }));
    expect(await screen.findByText(/Filled in Malanday, City of Marikina, Metro Manila\./)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Province/ })).toHaveTextContent("Metro Manila");
    expect(screen.getByRole("button", { name: /^City or municipality/ })).toHaveTextContent("City of Marikina");
    await waitFor(() => expect(screen.getByRole("button", { name: /^Barangay/ })).toHaveTextContent("Malanday"));
    expect(screen.getByLabelText(/^Postal code/)).toHaveValue("1805");
    const geoCall = fetchFn.mock.calls.map(([u]) => String(u)).find((u) => u.includes("/public/geo/reverse"));
    expect(geoCall).toContain("lat=14.65801");
    expect(geoCall).toContain("lng=121.10100");
  });

  it("asks for the barangay when only the town matched and uses the map postal code when we have none", async () => {
    setGeo({ lat: 15.9, lng: 120.6 });
    mockFetch((url) => (url.includes("/public/geo/reverse") ? ok({ province: "Pangasinan", city: "Nozip Town", barangay: null, postal_code: "2440" }) : slugOk(url)));
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.click(await screen.findByRole("button", { name: "Use my current location" }));
    expect(await screen.findByText("Filled in Nozip Town, Pangasinan. Choose your barangay from the list.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Postal code/)).toHaveValue("2440");
    expect(screen.getByLabelText(/^Postal code/)).not.toHaveAttribute("readonly");
  });

  it("explains when location is blocked or outside the Philippines", async () => {
    setGeo(1);
    const fetchFn = mockFetch((url) =>
      url.includes("/public/geo/reverse") ? fail(422, "validation_error", "Invalid", { location: "This location is outside the Philippines. Choose your address from the lists." }) : slugOk(url),
    );
    const user = userEvent.setup();
    render(<RegisterForm />);
    const button = await screen.findByRole("button", { name: "Use my current location" });
    await user.click(button);
    expect(await screen.findByText(/Location access is blocked/)).toBeInTheDocument();
    expect(fetchFn.mock.calls.some(([u]) => String(u).includes("/public/geo/reverse"))).toBe(false);

    setGeo({ lat: 35.68, lng: 139.69 });
    await user.click(button);
    expect(await screen.findByText("This location is outside the Philippines. Choose your address from the lists.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Province/ })).toHaveTextContent("Choose your province");
  });

  it("offers a retry when the address list cannot load", async () => {
    addressDown = true;
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    expect(await screen.findByText(/could not load the address list/i)).toBeInTheDocument();
    addressDown = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: /^Province/ })).toBeInTheDocument();
  });

  it("suggests a page address from the business name and checks availability", async () => {
    const fetcher = mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.type(screen.getByLabelText("Business name"), "Cool Breeze Aircon");
    expect(screen.getByLabelText("Page address")).toHaveValue("cool-breeze-aircon");
    expect(await screen.findByText("This address is available")).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledWith(expect.stringMatching(/\/public\/slugs\/cool-breeze-aircon$/), expect.anything());
  });

  it("shows when an address is taken", async () => {
    mockFetch(() => ok({ slug: "taken-co", available: false, reason: "This address is already taken." }));
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.type(screen.getByLabelText("Page address"), "taken-co");
    expect(await screen.findByText("This address is already taken.")).toBeInTheDocument();
  });

  it("preselects the plan from the URL and never pre-ticks consent", () => {
    search = new URLSearchParams("plan=pro");
    mockFetch(slugOk);
    render(<RegisterForm />);
    expect(screen.getByRole("radio", { name: /pro/i })).toBeChecked();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("on empty submit, focuses an error summary that links to each field", async () => {
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.click(screen.getByRole("button", { name: /create my workspace/i }));
    const alert = await screen.findByRole("alert");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(screen.getByRole("link", { name: /business name: enter your business name/i })).toHaveAttribute("href", "#reg-business_name");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/enter an email address/i);
  });

  it("toggles password visibility", async () => {
    mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    const pw = screen.getByLabelText("Password");
    expect(pw).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(pw).toHaveAttribute("type", "text");
  });

  it("keeps the submit button unavailable until everything is filled in and the terms are accepted", async () => {
    const fetcher = mockFetch(slugOk);
    const user = userEvent.setup();
    render(<RegisterForm />);
    const button = () => screen.getByRole("button", { name: /create my workspace/i });
    const needed = () => within(screen.getByText(/Still needed/).parentElement as HTMLElement).getAllByRole("listitem").map((li) => li.textContent);
    expect(button()).toHaveAttribute("aria-disabled", "true");
    expect(button()).toHaveAccessibleDescription(/Still needed/);
    expect(needed()).toEqual(expect.arrayContaining(["Business name", "Barangay", "First name", "Email", "A password that meets every rule", "Agree to the Terms of Service and Privacy Policy"]));

    await fillValid(user);
    await screen.findByText("This address is available");
    // Everything except the terms: still blocked, and only the terms are listed.
    await user.click(screen.getByRole("checkbox"));
    expect(needed()).toEqual(["Agree to the Terms of Service and Privacy Policy"]);
    expect(button()).toHaveAttribute("aria-disabled", "true");
    await user.click(button());
    expect(fetcher.mock.calls.some(([u]) => String(u).endsWith("/public/register"))).toBe(false);
    expect(await screen.findByRole("alert")).toHaveTextContent("Please accept the Terms of Service and Privacy Policy.");

    await user.click(screen.getByRole("checkbox"));
    expect(button()).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByText(/Still needed/)).not.toBeInTheDocument();
    // A weak password takes it back out of reach.
    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "aircon2026");
    expect(button()).toHaveAttribute("aria-disabled", "true");
    expect(needed()).toEqual(["A password that meets every rule"]);
  });

  it("submits, shows success and redirects to the tenant admin login", async () => {
    const assign = vi.spyOn(navigation, "assign").mockImplementation(() => {});
    const fetcher = mockFetch((url) =>
      url.endsWith("/public/register")
        ? ok({ business: { id: 1, slug: "cool-breeze-aircon", name: "Cool Breeze Aircon", status: "pending", plan: "free" }, owner: { id: 1, email: "maria@coolbreeze.test" }, login_path: "/sites/cool-breeze-aircon/admin/login" }, 201)
        : slugOk(url),
    );
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillValid(user);
    await screen.findByText("This address is available");
    expect(screen.getByRole("button", { name: /create my workspace/i })).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByText(/Still needed/)).not.toBeInTheDocument();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await user.click(screen.getByRole("button", { name: /create my workspace/i }));
    expect(await screen.findByRole("heading", { name: "Cool Breeze Aircon is registered" })).toBeInTheDocument();
    const post = fetcher.mock.calls.find(([u]) => String(u).endsWith("/public/register"));
    expect(JSON.parse(String(post?.[1]?.body))).toMatchObject({ slug: "cool-breeze-aircon", accept_terms: true, plan: "free", province: "Metro Manila", city: "City of Marikina", barangay: "Malanday", postal_code: "1805", owner_first_name: "Maria", owner_middle_name: null, owner_last_name: "Santos", owner_suffix: null });
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    expect(assign).toHaveBeenCalledWith(expect.stringMatching(/\/sites\/cool-breeze-aircon\/admin\/login$/));
    vi.useRealTimers();
  });

  it("maps server field errors back onto the form", async () => {
    mockFetch((url) => (url.endsWith("/public/register") ? fail(409, "slug_taken", "That page address was just taken.", { slug: "This address is already taken." }) : slugOk(url)));
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillValid(user);
    await screen.findByText("This address is available");
    await user.click(screen.getByRole("button", { name: /create my workspace/i }));
    expect(await screen.findByRole("link", { name: /page address: this address is already taken/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Page address")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows a retryable message when the server is unreachable", async () => {
    mockFetch((url) => {
      if (url.endsWith("/public/register")) throw new TypeError("Failed to fetch");
      return slugOk(url);
    });
    const user = userEvent.setup();
    render(<RegisterForm />);
    await fillValid(user);
    await screen.findByText("This address is available");
    await user.click(screen.getByRole("button", { name: /create my workspace/i }));
    expect(await screen.findByText(/could not reach the server/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create my workspace/i })).toBeEnabled();
  });

  it("uploads an optional business logo as multipart FormData and supports removing it", async () => {
    const fetcher = mockFetch((url) =>
      url.endsWith("/public/register")
        ? ok({ business: { id: 1, slug: "cool-breeze-aircon", name: "Cool Breeze Aircon", status: "pending", plan: "free", logo_path: "/v1/public/uploads/1/logo-1.png" }, owner: { id: 1, email: "maria@coolbreeze.test" }, login_path: "/sites/cool-breeze-aircon/admin/login" }, 201)
        : slugOk(url),
    );
    const user = userEvent.setup();
    render(<RegisterForm />);
    const fileInput = screen.getByLabelText(/Business logo/i);
    const logoFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "cool-logo.png", { type: "image/png" });
    await user.upload(fileInput, logoFile);
    expect(screen.getByText(/cool-logo\.png/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove business logo" }));
    expect(screen.queryByText(/cool-logo\.png/i)).not.toBeInTheDocument();

    await user.upload(fileInput, logoFile);
    await fillValid(user);
    await screen.findByText("This address is available");
    await user.click(screen.getByRole("button", { name: /create my workspace/i }));
    expect(await screen.findByRole("heading", { name: "Cool Breeze Aircon is registered" })).toBeInTheDocument();
    const post = fetcher.mock.calls.find(([u]) => String(u).endsWith("/public/register"));
    expect(post?.[1]?.body).toBeInstanceOf(FormData);
  });
});
