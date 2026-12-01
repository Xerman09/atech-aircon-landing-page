import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HeroPreview } from "./HeroPreview";

describe("HeroPreview", () => {
  it("renders dashboard walkthrough by default and switches between all workspace tabs", async () => {
    const user = userEvent.setup();
    render(<HeroPreview />);

    expect(screen.getByRole("tab", { name: "Dashboard" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Split type cleaning, 2 units/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Units & PMS" }));
    expect(screen.getByRole("tab", { name: "Units & PMS" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Daikin Split Inverter/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "CRM & Map" }));
    expect(screen.getByRole("tab", { name: "CRM & Map" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/OpenStreetMap pins/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "AR & P&L" }));
    expect(screen.getByRole("tab", { name: "AR & P&L" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/INV-2026-0042/i)).toBeInTheDocument();
  });
});
