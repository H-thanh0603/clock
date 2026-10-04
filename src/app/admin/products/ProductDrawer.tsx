"use client";

import { fmtDiff, type Draft } from "./product-draft";

const inputCls =
  "w-full bg-surface-container-high px-3 py-2 rounded text-body-md text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-1 focus:ring-primary";

export type HistoryEntry = {
  id: string;
  action: string;
  summary: string | null;
  byUserId?: string | null;
  changes?: Record<string, { from: unknown; to: unknown }> | null;
  createdAt: string;
};

export function ProductDrawer({
  editing,
  setEditing,
  isNew,
  history,
  error,
  busy,
  uploading,
  onUpload,
  onSave,
  onClose,
}: {
  editing: Draft;
  setEditing: (d: Draft) => void;
  isNew: boolean;
  history: HistoryEntry[];
  error: string;
  busy: boolean;
  uploading: boolean;
  onUpload: (file: File, target: "card" | "gallery") => void;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded bg-surface-container-low p-8">
      <h2 className="font-title-editorial text-title-editorial text-on-surface">
        {isNew ? "Thêm sản phẩm" : `Sửa ${editing.slug}`}
      </h2>
      {!isNew && history.length > 0 && (
        <div className="font-body-sm text-body-sm mt-3 rounded border border-outline-variant/40 px-4 py-3 text-on-surface-variant/80">
          <p className="mb-1 tracking-wider uppercase opacity-70">
            Lịch sử thay đổi
          </p>
          <ul className="space-y-1">
            {history.slice(0, 8).map((h) => (
              <li key={h.id} className="leading-snug">
                <span className="opacity-60">
                  {new Date(h.createdAt).toLocaleString("vi-VN")}
                </span>{" "}
                <span>{h.action}</span>
                {h.byUserId && (
                  <span
                    className={
                      h.byUserId.startsWith("agent/")
                        ? "ml-1 rounded bg-primary/15 px-1.5 py-0.5 text-primary"
                        : "ml-1 opacity-60"
                    }
                  >
                    {h.byUserId.startsWith("agent/")
                      ? `🤖 ${h.byUserId}`
                      : h.byUserId.slice(0, 8)}
                  </span>
                )}
                {h.changes && Object.keys(h.changes).length > 0 ? (
                  <span className="ml-1 opacity-80">
                    {Object.entries(h.changes).map(([k, d]) => (
                      <span key={k} className="mr-2 whitespace-nowrap">
                        {k}: {fmtDiff(d.from)} → {fmtDiff(d.to)}
                      </span>
                    ))}
                  </span>
                ) : (
                  h.summary &&
                  h.summary !== "no-change" && (
                    <span className="ml-1 opacity-70">({h.summary})</span>
                  )
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && (
        <p className="font-body-sm text-body-sm mt-4 rounded border border-error/40 bg-error-container/20 px-4 py-3 text-error">
          {error}
        </p>
      )}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {isNew && (
          <label className="block">
            <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
              Slug *
            </span>
            <input
              className={inputCls}
              value={editing.slug}
              onChange={(e) =>
                setEditing({ ...editing, slug: e.target.value })
              }
              placeholder="vidu-chronos-01"
            />
          </label>
        )}
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Tên *
          </span>
          <input
            className={inputCls}
            value={editing.name}
            onChange={(e) =>
              setEditing({ ...editing, name: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Reference *
          </span>
          <input
            className={inputCls}
            value={editing.reference}
            onChange={(e) =>
              setEditing({ ...editing, reference: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Collection
          </span>
          <select
            className={inputCls}
            value={editing.collection}
            onChange={(e) =>
              setEditing({ ...editing, collection: e.target.value })
            }
          >
            {[
              "tourbillon",
              "grand-complication",
              "skeleton",
              "sport",
              "classic",
              "accessory",
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Giá USD *
          </span>
          <input
            className={inputCls}
            type="number"
            value={editing.priceUsd}
            onChange={(e) =>
              setEditing({ ...editing, priceUsd: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Calibre
          </span>
          <input
            className={inputCls}
            value={editing.calibre}
            onChange={(e) =>
              setEditing({ ...editing, calibre: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Đường kính (mm)
          </span>
          <input
            className={inputCls}
            type="number"
            value={editing.diameterMm}
            onChange={(e) =>
              setEditing({ ...editing, diameterMm: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Tồn kho
          </span>
          <input
            className={inputCls}
            type="number"
            min={0}
            value={editing.stock}
            onChange={(e) =>
              setEditing({ ...editing, stock: e.target.value })
            }
          />
        </label>
        <label className="block md:col-span-2">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Vật liệu vỏ
          </span>
          <input
            className={inputCls}
            value={editing.caseMaterial}
            onChange={(e) =>
              setEditing({ ...editing, caseMaterial: e.target.value })
            }
          />
        </label>
        <label className="block md:col-span-2">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Nhãn dây
          </span>
          <input
            className={inputCls}
            value={editing.strapLabel}
            onChange={(e) =>
              setEditing({ ...editing, strapLabel: e.target.value })
            }
          />
        </label>
        <label className="block md:col-span-2">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Ảnh bìa (URL hoặc upload)
          </span>
          <div className="flex gap-2">
            <input
              className={inputCls}
              value={editing.cardImage}
              onChange={(e) =>
                setEditing({ ...editing, cardImage: e.target.value })
              }
            />
            <label className="shrink-0 cursor-pointer rounded bg-surface-container-high px-4 py-2 font-label-spec text-label-spec tracking-[0.15em] text-on-surface uppercase hover:text-primary">
              {uploading ? "..." : "Upload"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f, "card");
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </label>
        <label className="block md:col-span-2">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Mô tả ngắn
          </span>
          <textarea
            className={inputCls}
            rows={2}
            value={editing.shortDescription}
            onChange={(e) =>
              setEditing({ ...editing, shortDescription: e.target.value })
            }
          />
        </label>
        <label className="block md:col-span-2">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Ảnh chi tiết (mỗi dòng 1 URL)
          </span>
          <div className="mb-2">
            <label className="inline-block cursor-pointer rounded bg-surface-container-high px-4 py-2 font-label-spec text-label-spec tracking-[0.15em] text-on-surface uppercase hover:text-primary">
              {uploading ? "Đang upload..." : "+ Thêm ảnh từ máy"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f, "gallery");
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <textarea
            className={inputCls}
            rows={3}
            value={editing.images}
            onChange={(e) =>
              setEditing({ ...editing, images: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Badges (cách nhau dấu phẩy)
          </span>
          <input
            className={inputCls}
            value={editing.badges}
            onChange={(e) =>
              setEditing({ ...editing, badges: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Complications (cách nhau dấu phẩy)
          </span>
          <input
            className={inputCls}
            value={editing.complications}
            onChange={(e) =>
              setEditing({ ...editing, complications: e.target.value })
            }
          />
        </label>
        <label className="block md:col-span-2">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Câu chuyện (narrative)
          </span>
          <textarea
            className={inputCls}
            rows={3}
            value={editing.narrative}
            onChange={(e) =>
              setEditing({ ...editing, narrative: e.target.value })
            }
          />
        </label>
        {/* Certified Pre-Owned — chỉ hiện khi là hàng cũ; BE validate chặt */}
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Tình trạng phân phối
          </span>
          <select
            className={inputCls}
            value={editing.condition}
            onChange={(e) =>
              setEditing({ ...editing, condition: e.target.value })
            }
          >
            <option value="NEW">Hàng mới (NEW)</option>
            <option value="PRE_OWNED">Certified Pre-Owned</option>
          </select>
        </label>
        {editing.condition === "PRE_OWNED" && (
          <>
            <label className="block">
              <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
                Đơn vị kiểm định
              </span>
              <input
                className={inputCls}
                value={editing.certifiedBy}
                placeholder="Aurel & Co. Atelier — Certified Pre-Owned"
                onChange={(e) =>
                  setEditing({ ...editing, certifiedBy: e.target.value })
                }
              />
            </label>
            <label className="block">
              <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
                Ngày cấp chứng thư
              </span>
              <input
                className={inputCls}
                type="date"
                value={editing.certifiedAt}
                onChange={(e) =>
                  setEditing({ ...editing, certifiedAt: e.target.value })
                }
              />
            </label>
            <label className="block md:col-span-2">
              <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
                Lịch sử kiểm định / service — mỗi dòng: ngày | việc làm | chi tiết (tùy chọn)
              </span>
              <textarea
                className={inputCls}
                rows={3}
                value={editing.serviceHistory}
                placeholder={"2026-08 | Full service | Thay dầu, cân timing"}
                onChange={(e) =>
                  setEditing({ ...editing, serviceHistory: e.target.value })
                }
              />
            </label>
          </>
        )}
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Rating (0–5)
          </span>
          <input
            className={inputCls}
            type="number"
            step="0.1"
            min={0}
            max={5}
            value={editing.ratingValue}
            onChange={(e) =>
              setEditing({ ...editing, ratingValue: e.target.value })
            }
          />
        </label>
        <label className="block">
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Số đánh giá
          </span>
          <input
            className={inputCls}
            type="number"
            min={0}
            value={editing.ratingCount}
            onChange={(e) =>
              setEditing({ ...editing, ratingCount: e.target.value })
            }
          />
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={editing.inBoutique}
            onChange={(e) =>
              setEditing({ ...editing, inBoutique: e.target.checked })
            }
            className="h-5 w-5 accent-primary"
          />
          <span className="font-label-spec text-label-spec tracking-wider text-on-surface-variant uppercase">
            Trưng bày ở boutique
          </span>
        </label>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          className="rounded px-5 py-3 font-label-spec text-label-spec tracking-[0.2em] text-on-surface-variant uppercase hover:text-on-surface"
        >
          Hủy
        </button>
        <button
          onClick={onSave}
          disabled={busy}
          className="rounded bg-primary px-6 py-3 font-label-spec text-label-spec font-semibold tracking-[0.2em] text-on-primary uppercase hover:bg-secondary disabled:opacity-50"
        >
          {busy ? "Đang lưu..." : "Lưu"}
        </button>
      </div>
    </div>
  </div>
  );
}
