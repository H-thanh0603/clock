"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { csrfFetch } from "@/lib/api-client";
import { USD_TO_VND } from "@/lib/pricing";
import { DIALS, MATERIALS, MOVEMENTS } from "./config";

/**
 * Actions của bespoke configurator — tách khỏi JSX 800 dòng để test
 * logic submit/vault không cần render.
 */
export function useBespokeActions(opts: {
  movement: string;
  material: string;
  dial: string;
  addonNames: string;
  total: number;
}) {
  const { addItem } = useCart();
  const [bespokeAdded, setBespokeAdded] = useState(false);
  const [dossierSent, setDossierSent] = useState(false);
  const [dossierSending, setDossierSending] = useState(false);
  const [dossierErr, setDossierErr] = useState("");

  const addBespokeToVault = () => {
    const m = MOVEMENTS[opts.movement as keyof typeof MOVEMENTS];
    const mat = MATERIALS[opts.material as keyof typeof MATERIALS];
    const d = DIALS[opts.dial as keyof typeof DIALS];
    addItem({
      slug: `bespoke-${opts.movement}-${opts.material}-${opts.dial}`,
      name: `Bespoke Độc Bản — ${m.name} / ${mat.name}`,
      priceUsd: opts.total,
      priceVnd: opts.total * USD_TO_VND,
      image: "/images/stitch/23_AB6AXuAy3J.jpg",
      strap: `Mặt số: ${d.name}${opts.addonNames ? ` • ${opts.addonNames}` : ""}`,
    });
    setBespokeAdded(true);
    window.setTimeout(() => setBespokeAdded(false), 2000);
  };

  const submitDossier = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = (id: string) =>
      (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null)?.value ?? "";
    const name = val("bespoke-name").trim();
    const phone = val("bespoke-channel").trim();
    if (!name || !phone) {
      setDossierErr("Cần họ tên và số liên lạc — concierge gọi lại trong 2 giờ.");
      return;
    }
    setDossierSending(true);
    setDossierErr("");
    try {
      const m = MOVEMENTS[opts.movement as keyof typeof MOVEMENTS];
      const mat = MATERIALS[opts.material as keyof typeof MATERIALS];
      const d = DIALS[opts.dial as keyof typeof DIALS];
      const res = await csrfFetch("/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "BESPOKE",
          name,
          phone,
          email: val("bespoke-email").trim() || undefined,
          message: `Khu vực: ${val("bespoke-country")}. Ngân sách: ${val("bespoke-budget")}. Ý tưởng: ${val("bespoke-idea")}`.slice(0, 1900),
          payload: {
            movement: m.name,
            material: mat.name,
            dial: d.name,
            addons: opts.addonNames || null,
            estimatedUsd: opts.total,
            duration: m.duration,
          },
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setDossierSent(true);
    } catch {
      setDossierErr("Không gửi được hồ sơ — vui lòng thử lại.");
    } finally {
      setDossierSending(false);
    }
  };

  return {
    bespokeAdded,
    dossierSent,
    dossierSending,
    dossierErr,
    addBespokeToVault,
    submitDossier,
  };
}
