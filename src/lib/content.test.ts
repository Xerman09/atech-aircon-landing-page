import { describe, expect, it } from "vitest";
import * as content from "./content";
import { priceLabel } from "@/components/PricingCards";

/** Collects every string in the content module (deep). */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object" && !("$$typeof" in (value as object)) && typeof value !== "function") {
    Object.values(value as Record<string, unknown>).forEach((v) => strings(v, out));
  }
  return out;
}

const all = strings({ ...content });

describe("marketing copy rules", () => {
  it("contains no emoji", () => {
    const emoji = /\p{Extended_Pictographic}/u;
    expect(all.filter((s) => emoji.test(s))).toEqual([]);
  });

  it("contains no hyphens inside sentences", () => {
    expect(all.filter((s) => / - |\w-\w/.test(s) && !/^[a-z]+$/.test(s))).toEqual([]);
  });

  it("avoids banned filler words", () => {
    const banned = /revolutionize|supercharge|cutting edge|effortless|transform your workflow|next level|harness the power|world class/i;
    expect(all.filter((s) => banned.test(s))).toEqual([]);
  });

  it("has 6 to 12 FAQs", () => {
    expect(content.faqs.length).toBeGreaterThanOrEqual(6);
    expect(content.faqs.length).toBeLessThanOrEqual(12);
  });
});

describe("pricing", () => {
  it("never shows an invented price while prices are unpublished", () => {
    for (const plan of content.plans) {
      if (plan.price === null) expect(priceLabel(plan)).toBe("Price to be announced");
    }
  });

  it("formats published prices in pesos", () => {
    expect(priceLabel({ ...content.plans[0], price: 1499 })).toBe("₱1,499.00 / month");
  });
});
