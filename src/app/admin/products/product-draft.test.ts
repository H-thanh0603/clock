import { describe, expect, it } from "vitest";
import {
  EMPTY_DRAFT,
  fmtDiff,
  parseServiceHistory,
  splitCommas,
  splitLines,
  toDraft,
} from "./product-draft";
import type { Product } from "@/data/products";

/**
 * Pure của ProductManager — Draft mapping 2 chiều + parse textarea.
 * Tách khỏi JSX để test không cần render.
 */
const row = (over: Partial<Product> = {}): Product => ({
  slug: "p1",
  name: "X",
  reference: "R1",
  collection: "classic",
  priceUsd: 1000,
  priceVnd: 25200000,
  shortDescription: "",
  badges: ["a", "b"],
  strapLabel: "",
  cardImage: "",
  images: ["i1", "i2"],
  calibre: "",
  diameterMm: 40,
  caseMaterial: "",
  complications: ["Tourbillon"],
  inBoutique: true,
  stock: 1,
  specs: [],
  narrative: "",
  ...over,
});

describe("toDraft", () => {
  it("map đủ field + join array + CPO", () => {
    const d = toDraft(
      row({
        condition: "PRE_OWNED",
        certifiedBy: "Atelier",
        certifiedAt: "2026-08-14T00:00:00.000Z",
        serviceHistory: [{ date: "2026-08", label: "Full service", detail: "dầu" }],
        ratingValue: 4.6,
        ratingCount: 12,
      }),
    );
    expect(d.priceUsd).toBe("1000");
    expect(d.images).toBe("i1\ni2");
    expect(d.badges).toBe("a, b");
    expect(d.condition).toBe("PRE_OWNED");
    expect(d.certifiedAt).toBe("2026-08-14");
    expect(d.serviceHistory).toBe("2026-08 | Full service | dầu");
    expect(d.ratingValue).toBe("4.6");
  });

  it("row mới (null CPO) → default NEW + rỗng", () => {
    const d = toDraft(row());
    expect(d.condition).toBe("NEW");
    expect(d.certifiedBy).toBe("");
    expect(d.serviceHistory).toBe("");
  });

  it("EMPTY_DRAFT là NEW sạch", () => {
    expect(EMPTY_DRAFT.condition).toBe("NEW");
    expect(EMPTY_DRAFT.slug).toBe("");
    expect(EMPTY_DRAFT.inBoutique).toBe(true);
  });
});

describe("parseServiceHistory", () => {
  it("dòng đủ 3 phần + bỏ dòng thiếu", () => {
    expect(
      parseServiceHistory("2026-08 | Full service | Thay dầu\n| thiếu ngày\n2025-11 | Kiểm định"),
    ).toEqual([
      { date: "2026-08", label: "Full service", detail: "Thay dầu" },
      { date: "2025-11", label: "Kiểm định" },
    ]);
  });

  it("rỗng → []", () => {
    expect(parseServiceHistory("")).toEqual([]);
  });
});

describe("splitLines/splitCommas", () => {
  it("trim + bỏ rỗng", () => {
    expect(splitLines("a\n\n b \n")).toEqual(["a", "b"]);
    expect(splitCommas("a, b,,c ")).toEqual(["a", "b", "c"]);
  });
});

describe("fmtDiff", () => {
  it("null/bool/object/dài", () => {
    expect(fmtDiff(null)).toBe("∅");
    expect(fmtDiff(true)).toBe("có");
    expect(fmtDiff("x".repeat(100))).toHaveLength(61);
    expect(fmtDiff({ a: 1 })).toBe('{"a":1}');
  });
});
