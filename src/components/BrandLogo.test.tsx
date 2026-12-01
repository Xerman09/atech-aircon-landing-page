import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandLogo, BrandMarkIcon } from "./BrandLogo";

describe("BrandLogo", () => {
  it("renders the SVG brand emblem and ATech Aircon wordmark", () => {
    const { container } = render(<BrandLogo sublabel="Philippines" />);
    expect(screen.getByText("ATech Aircon")).toBeInTheDocument();
    expect(screen.getByText("Philippines")).toBeInTheDocument();
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("renders standalone icon emblem", () => {
    const { container } = render(<BrandMarkIcon className="size-10" />);
    expect(container.querySelector("svg")).toHaveClass("size-10");
  });
});
