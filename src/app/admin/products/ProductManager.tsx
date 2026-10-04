"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiUrl, csrfFetch } from "@/lib/api-client";
import type { Product } from "@/data/products";
import { formatUsd } from "@/data/products";
import {
  EMPTY_DRAFT,
  parseServiceHistory,
  splitCommas,
  splitLines,
  toDraft,
  type Draft,
} from "./product-draft";
import { ProductDrawer, type HistoryEntry } from "./ProductDrawer";

export function ProductManager({
  items,
  total,
  page,
  limit,
  q,
}: {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  q: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(q);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const pageCount = Math.max(1, Math.ceil(total / limit));

  const goTo = (nextPage: number, nextQ?: string) =>
    router.push(
      `/admin/products?${new URLSearchParams({
        page: String(nextPage),
        ...(nextQ !== undefined && nextQ ? { q: nextQ } : {}),
      })}`
    );

  const openNew = () => {
    setEditing({ ...EMPTY_DRAFT });
    setIsNew(true);
    setError("");
  };

  const openEdit = (p: Product) => {
    setEditing(toDraft(p));
    setIsNew(false);
    setError("");
    setHistory([]);
    fetch(apiUrl(`/admin/products/${p.slug}/events`), {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((h) => setHistory(Array.isArray(h) ? h : []))
      .catch(() => {});
  };

  const uploadImage = async (file: File, target: "card" | "gallery") => {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      // csrfFetch + FormData: không set Content-Type tay (browser tự boundary).
      const token = document.cookie.match(/(?:^|; )aurel_csrf=([^;]*)/)?.[1];
      const res = await fetch(apiUrl("/admin/uploads"), {
        method: "POST",
        credentials: "include",
        headers: token ? { "x-csrf-token": decodeURIComponent(token) } : {},
        body: form,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok)
        throw new Error(
          (data && (Array.isArray(data.message) ? data.message.join(", ") : data.message)) ??
            "Upload thất bại"
        );
      const url = data.url as string;
      setEditing((prev) => {
        if (!prev) return prev;
        if (target === "card") return { ...prev, cardImage: url };
        return { ...prev, images: prev.images ? `${prev.images}\n${url}` : url };
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload thất bại");
    } finally {
      setUploading(false);
    }
  };

  const toggleBoutique = async (p: Product) => {    try {
      const res = await csrfFetch(`/admin/products/${p.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ inBoutique: !p.inBoutique }),
      });
      if (!res.ok) throw new Error("Cập nhật thất bại");
      router.refresh();
    } catch {
      alert("Không đổi được trạng thái hiển thị");
    }
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const payload = {
        name: editing.name,
        reference: editing.reference,
        collection: editing.collection,
        priceUsd: Number(editing.priceUsd),
        shortDescription: editing.shortDescription,
        strapLabel: editing.strapLabel,
        cardImage: editing.cardImage,
        calibre: editing.calibre,
        diameterMm: Number(editing.diameterMm),
        stock: Math.max(0, Math.floor(Number(editing.stock) || 0)),
        caseMaterial: editing.caseMaterial,
        narrative: editing.narrative,
        images: splitLines(editing.images),
        badges: splitCommas(editing.badges),
        complications: splitCommas(editing.complications),
        inBoutique: editing.inBoutique,
        condition: editing.condition === "PRE_OWNED" ? "PRE_OWNED" : "NEW",
        certifiedBy: editing.certifiedBy.trim() || null,
        certifiedAt: editing.certifiedAt || null,
        serviceHistory: parseServiceHistory(editing.serviceHistory),
        ratingValue: editing.ratingValue ? Number(editing.ratingValue) : null,
        ratingCount: editing.ratingCount ? Number(editing.ratingCount) : null,
        ...(isNew ? { slug: editing.slug } : {}),
      };
      const res = await csrfFetch(
        isNew ? "/admin/products" : `/admin/products/${editing.slug}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          (Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message) ??
            data.error ??
            "Lưu thất bại"
        );
      setEditing(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lưu thất bại");
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    "w-full bg-surface-container-high px-3 py-2 rounded text-body-md text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <div>
      <div className="mt-space-lg flex items-center justify-between gap-space-md">
        <p className="font-body-md text-body-md text-on-surface-variant">
          {total} mẫu (trang {page}/{pageCount}) • tắt “Boutique” để ẩn khỏi cửa
          hàng (không xóa cứng vì còn ràng buộc đơn hàng)
        </p>
        <button
          onClick={openNew}
          className="rounded bg-primary px-5 py-3 font-label-spec text-label-spec font-semibold tracking-[0.2em] text-on-primary uppercase hover:bg-secondary"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {/* Tìm kiếm server-side */}
      <form
        className="mt-space-sm flex gap-space-xs"
        onSubmit={(e) => {
          e.preventDefault();
          goTo(1, search.trim());
        }}
      >
        <input
          className={inputCls}
          placeholder="Tìm theo tên hoặc mã tham chiếu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          type="submit"
          className="rounded bg-surface-container px-4 py-2 font-label-spec text-label-spec uppercase text-on-surface hover:bg-surface-container-high transition-colors"
        >
          Tìm
        </button>
        {q && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              goTo(1, "");
            }}
            className="rounded bg-surface-container px-4 py-2 font-label-spec text-label-spec uppercase text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            Xóa
          </button>
        )}
      </form>

      <div className="mt-space-md space-y-space-xs">
        {items.map((p) => (
          <div
            key={p.slug}
            className="flex flex-wrap items-center justify-between gap-space-sm rounded bg-surface-container px-5 py-4"
          >
            <div className="flex items-center gap-4">
              {p.cardImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.cardImage}
                  alt={p.name}
                  className="h-14 w-14 rounded object-cover"
                />
              )}
              <div>
                <p className="font-body-md text-body-md font-semibold text-on-surface">
                  {p.name}{" "}
                  <span className="font-body-sm text-body-sm font-normal text-on-surface-variant">
                    • {p.reference}
                  </span>
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {p.collection} • {formatUsd(p.priceUsd)} •{" "}
                  {p.inBoutique ? "Đang trưng bày" : "Đang ẩn"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toggleBoutique(p)}
                className="rounded border border-primary-container/50 px-4 py-2 font-label-spec text-label-spec tracking-[0.15em] text-primary uppercase hover:bg-primary hover:text-on-primary"
              >
                {p.inBoutique ? "Ẩn" : "Hiện"}
              </button>
              <button
                onClick={() => openEdit(p)}
                className="rounded bg-surface-container-high px-4 py-2 font-label-spec text-label-spec tracking-[0.15em] text-on-surface uppercase hover:text-primary"
              >
                Sửa
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Phân trang server-side */}
      {pageCount > 1 && (
        <div className="mt-space-lg flex items-center justify-center gap-space-sm">
          <button
            disabled={page <= 1}
            onClick={() => goTo(page - 1, q)}
            className="rounded bg-surface-container px-4 py-2 font-label-spec text-label-spec uppercase text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-40"
          >
            ← Trước
          </button>
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Trang {page} / {pageCount}
          </span>
          <button
            disabled={page >= pageCount}
            onClick={() => goTo(page + 1, q)}
            className="rounded bg-surface-container px-4 py-2 font-label-spec text-label-spec uppercase text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-40"
          >
            Sau →
          </button>
        </div>
      )}

      {editing && (
        <ProductDrawer
          editing={editing}
          setEditing={setEditing}
          isNew={isNew}
          history={history}
          error={error}
          busy={busy}
          uploading={uploading}
          onUpload={uploadImage}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
