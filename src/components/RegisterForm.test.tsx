import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

let search = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => search }));

const { RegisterForm, navigation } = await import("./RegisterForm");

const ok = (data: unknown, status = 200) => new Response(JSON.stringify({ success: true, data, meta: null, error: null }), { status });
const fail = (status: number, code: string, message: string, fields?: Record<string, string>) =>
  new Response(JSON.stringify({ success: false, data: null, meta: null, error: { code, message, details: fields ? { fields } : undefined } }), { status });

type Handler = (url: string, init?: RequestInit) => Response;
function mockFetch(handler: Handler) {
  const fn = vi.fn((url: string, init?: RequestInit) => Promise.resolve(handler(url, init)));
  vi.stubGlobal("fetch", fn);
  return fn;
}

const slugOk: Handler = (url) => ok({ slug: url.split("/").pop(), available: true, reason: null });

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Business name"), "Cool Breeze Aircon");
  await user.type(screen.getByLabelText("Barangay"), "Malanday");
  await user.type(screen.getByLabelText("City or municipality"), "Marikina");
  await user.click(screen.getByRole("button", { name: /^Province/ }));
  await user.type(screen.getByRole("combobox", { name: "Filter province" }), "metro");
  await user.click(screen.getByRole("option", { name: "Metro Manila" }));
  await user.type(screen.getByLabelText("Your full name"), "Maria Santos");
  await user.type(screen.getByLabelText("Email"), "maria@coolbreeze.test");
  await user.type(screen.getByLabelText("Mobile number"), "0917 123 4567");
  await user.type(screen.getByLabelText("Password"), "Aircon2026pass");
  await user.click(screen.getByRole("checkbox"));
}

beforeEach(() => {
  search = new URLSearchParams();
  vi.unstubAllGlobals();
});

describe("RegisterForm", () => {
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
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await user.click(screen.getByRole("button", { name: /create my workspace/i }));
    expect(await screen.findByRole("heading", { name: "Cool Breeze Aircon is registered" })).toBeInTheDocument();
    const post = fetcher.mock.calls.find(([u]) => String(u).endsWith("/public/register"));
    expect(JSON.parse(String(post?.[1]?.body))).toMatchObject({ slug: "cool-breeze-aircon", accept_terms: true, plan: "free" });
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
