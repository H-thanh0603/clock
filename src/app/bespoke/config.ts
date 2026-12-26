export const MOVEMENTS = {
  tourbillon: { name: "Flying Tourbillon 3D", price: 190000, duration: "10 – 12 Tháng" },
  repeater: { name: "Minute Repeater Cathedral", price: 280000, duration: "12 – 14 Tháng" },
  chronograph: { name: "Chronographe Monopoussoir", price: 150000, duration: "8 – 10 Tháng" },
  perpetual: { name: "Celestial Perpetual Calendar", price: 210000, duration: "10 – 12 Tháng" },
  // Barbell entry tier (research 2026: khách dồn về 2 đầu giá, giữa yếu) +
  // moonphase — complication thẩm mỹ tăng nhanh nhất ngành (+15% đơn vị).
  "first-timepiece": { name: "Automatic Classique — First Timepiece", price: 6800, duration: "3 – 4 Tháng" },
  moonphase: { name: "Moonphase Astronomique", price: 88000, duration: "6 – 8 Tháng" },
} as const;
export type MovementKey = keyof typeof MOVEMENTS;

export const MATERIALS = {
  "rose-gold": { name: "Aurel 5N Rose Gold", delta: 0 },
  platinum: { name: "Platinum 950", delta: 35000 },
  titanium: { name: "Titanium Grade 5", delta: 0 },
  ceramic: { name: "Ceramic Nhám Velvet", delta: 0 },
} as const;
export type MaterialKey = keyof typeof MATERIALS;

export const DIALS = {
  guilloche: { name: "Guilloché Rose Engine", delta: 0 },
  meteorite: { name: "Phiến Thiên Thạch Muonionalusta", delta: 20000 },
  grandfeu: { name: "Tráng Men Grand Feu", delta: 25000 },
  skeleton: { name: "Khắc Chạm Rỗng Skeleton", delta: 0 },
} as const;
export type DialKey = keyof typeof DIALS;

export const fmtUsd = (n: number) =>
  "$" + new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);

