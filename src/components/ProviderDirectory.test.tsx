import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

let search = new URLSearchParams();
const replace = vi.fn((url: string) => {
  search = new URLSearchParams(url.split("?")[1] ?? "");
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/providers",
  useSearchParams: () => search,
}));

const { ProviderDirectory } = await import("./ProviderDirectory");

const envelope = (data: unknown, meta: unknown = null) => new Response(JSON.stringify({ success: true, data, meta, error: null }), { status: 200 });
const locations = [{ city: "Pasig", barangays: ["Kapitolyo"] }];
const provider = { slug: "frost-co", name: "Frost Co", phone: "0917 000 0002", email: null, barangay: "Kapitolyo", city: "Pasig", province: null, logo_path: null, primary_color: null, accent_color: null, coverage_areas: [] };

function mockFetch(handler: (url: string) => Response | Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(handler(url))));
}

beforeEach(() => {
  search = new URLSearchParams();
  replace.mockClear();
  vi.unstubAllGlobals();
});

describe("ProviderDirectory", () => {
  it("shows skeletons, then provider cards with booking links", async () => {
    mockFetch((url) => (url.includes("locations") ? envelope(locations) : envelope([provider], { page: 1, per_page: 12, total: 1, total_pages: 1 })));
    render(<ProviderDirectory />);
    expect(screen.getByRole("region", { name: /providers/i })).toHaveAttribute("aria-busy", "true");
    expect(await screen.findByRole("heading", { name: "Frost Co" })).toBeInTheDocument();
    expect(screen.getByText("1 provider found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view booking page for frost co/i })).toHaveAttribute("href", expect.stringMatching(/\/sites\/frost-co$/));
    expect(screen.getByRole("link", { name: /call frost co/i })).toHaveAttribute("href", "tel:09170000002");
  });

  it("shows an empty state with a registration call to action", async () => {
    mockFetch((url) => (url.includes("locations") ? envelope([]) : envelope([], { page: 1, per_page: 12, total: 0, total_pages: 0 })));
    render(<ProviderDirectory />);
    expect(await screen.findByText("No providers are listed yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /register your business/i })).toHaveAttribute("href", "/register");
  });

  it("shows an error with a working retry button", async () => {
    let calls = 0;
    mockFetch((url) => {
      if (url.includes("locations")) return envelope(locations);
      calls++;
      return calls === 1
        ? new Response(JSON.stringify({ success: false, data: null, meta: null, error: { code: "server_error", message: "An unexpected error occurred." } }), { status: 500 })
        : envelope([provider], { page: 1, per_page: 12, total: 1, total_pages: 1 });
    });
    render(<ProviderDirectory />);
    expect(await screen.findByRole("alert")).toHaveTextContent("An unexpected error occurred.");
    await userEvent.setup().click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByRole("heading", { name: "Frost Co" })).toBeInTheDocument();
  });

  it("debounces name search into the URL", async () => {
    mockFetch((url) => (url.includes("locations") ? envelope(locations) : envelope([], { page: 1, per_page: 12, total: 0, total_pages: 0 })));
    render(<ProviderDirectory />);
    await userEvent.setup().type(screen.getByLabelText("Business name"), "frost");
    expect(replace).not.toHaveBeenCalledWith(expect.stringContaining("q=f"), expect.anything());
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/providers?q=frost", { scroll: false }), { timeout: 1500 });
    expect(replace).toHaveBeenCalledTimes(1);
  });
});
