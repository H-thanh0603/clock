import type { Product } from "@/data/products";

export type Draft = {
  slug: string;
  name: string;
  reference: string;
  collection: string;
  priceUsd: string;
  shortDescription: string;
  strapLabel: string;
  cardImage: string;
  calibre: string;
  diameterMm: string;
  stock: string;
  caseMaterial: string;
  narrative: string;
  images: string;
  badges: string;
  complications: string;
  inBoutique: boolean;
  // Certified Pre-Owned
  condition: string;
  certifiedBy: string;
  certifiedAt: string;
  serviceHistory: string;
  ratingValue: string;
  ratingCount: string;
};

const EMPTY: Draft = {
  slug: "",
  name: "",
  reference: "",
  collection: "classic",
  priceUsd: "",
  shortDescription: "",
  strapLabel: "",
  cardImage: "",
  calibre: "",
  diameterMm: "",
  stock: "1",
  caseMaterial: "",
  narrative: "",
  images: "",
  badges: "",
  complications: "",
  inBoutique: true,
  condition: "NEW",
  certifiedBy: "",
  certifiedAt: "",
  serviceHistory: "",
  ratingValue: "",
  ratingCount: "",
};

function toDraft(p: Product): Draft {
  return {
    slug: p.slug,
    name: p.name,
    reference: p.reference,
    collection: p.collection,
    priceUsd: String(p.priceUsd),
    shortDescription: p.shortDescription,
    strapLabel: p.strapLabel,
    cardImage: p.cardImage,
    calibre: p.calibre,
    diameterMm: String(p.diameterMm),
    stock: String(p.stock ?? 1),
    caseMaterial: p.caseMaterial,
    narrative: p.narrative,
    images: p.images.join("\n"),
    badges: p.badges.join(", "),
    complications: p.complications.join(", "),
    inBoutique: p.inBoutique,
    condition: p.condition ?? "NEW",
    certifiedBy: p.certifiedBy ?? "",
    certifiedAt: p.certifiedAt ? String(p.certifiedAt).slice(0, 10) : "",
    serviceHistory: (p.serviceHistory ?? [])
      .map((h) => `${h.date} | ${h.label}${h.detail ? ` | ${h.detail}` : ""}`)
      .join("\n"),
    ratingValue: p.ratingValue ? String(p.ratingValue) : "",
    ratingCount: p.ratingCount ? String(p.ratingCount) : "",
  };
}

function splitLines(v: string) {
  return v
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitCommas(v: string) {
  return v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Textarea CPO: mỗi dòng "ngày | việc đã làm | chi tiết (tùy chọn)". */
function parseServiceHistory(v: string) {
  return v
    .split("\n")
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter((parts) => parts[0] && parts[1])
    .map(([date, label, detail]) => ({
      date,
      label,
      ...(detail ? { detail } : {}),
    }));
}

/** Giá trị trong diff audit (old/new) → chuỗi ngắn, an toàn để hiển thị. */
function fmtDiff(v: unknown): string {
  if (v === null || v === undefined) return "∅";
  if (typeof v === "boolean") return v ? "có" : "không";
  if (typeof v === "object") {
    const s = JSON.stringify(v);
    return s && s.length > 60 ? `${s.slice(0, 60)}…` : (s ?? "∅");
  }
  const s = String(v);
  return s.length > 60 ? `${s.slice(0, 60)}…` : s;
}


export { toDraft, splitLines, splitCommas, parseServiceHistory, fmtDiff };
export const EMPTY_DRAFT: Draft = EMPTY;
