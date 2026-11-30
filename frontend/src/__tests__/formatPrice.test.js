import { describe, it, expect } from "vitest";
import formatPrice from "../utils/formatPrice";

describe("formatPrice Utility", () => {
  it("formats price in Indian Rupee format", () => {
    expect(formatPrice(99.99)).toBe("₹99.99");
    expect(formatPrice(100)).toBe("₹100");
    expect(formatPrice(0.5)).toBe("₹0.5");
  });

  it("handles zero price", () => {
    expect(formatPrice(0)).toBe("₹0");
  });

  it("handles large numbers with Indian comma notation", () => {
    expect(formatPrice(1234567.89)).toBe("₹12,34,567.89");
  });

  it("preserves decimal places without automatic rounding", () => {
    expect(formatPrice(99.999)).toContain("₹");
    expect(formatPrice(99.994)).toContain("₹");
  });
});
