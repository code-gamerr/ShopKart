import { describe, it, expect } from "vitest";
import { formatPrice } from "../utils/formatPrice";

describe("formatPrice Utility", () => {
  it("formats price with two decimal places", () => {
    expect(formatPrice(99.99)).toBe("$99.99");
    expect(formatPrice(100)).toBe("$100.00");
    expect(formatPrice(0.5)).toBe("$0.50");
  });

  it("handles zero price", () => {
    expect(formatPrice(0)).toBe("$0.00");
  });

  it("handles large numbers", () => {
    expect(formatPrice(1234567.89)).toBe("$1,234,567.89");
  });

  it("handles negative numbers", () => {
    expect(formatPrice(-50.25)).toBe("-$50.25");
  });

  it("rounds to two decimal places", () => {
    expect(formatPrice(99.999)).toBe("$100.00");
    expect(formatPrice(99.994)).toBe("$99.99");
  });
});
