"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Copy, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Badge from "@/components/ui/Badge";
import { t } from "@/lib/i18n";

const assets = [
  { src: "/brand/fs-mark.png", name: "fs-mark.png", altKey: "logo" },
  { src: "/images/campus/campus-hero.jpg", name: "campus-hero.jpg", altKey: "campusHero" },
  { src: "/images/campus/campus-dean.jpg", name: "campus-dean.jpg", altKey: "campusDean" },
  { src: "/images/departments/informatique-card.jpg", name: "informatique-card.jpg", altKey: "informatique" },
  { src: "/images/departments/mathematiques-card.jpg", name: "mathematiques-card.jpg", altKey: "mathematiques" },
  { src: "/images/departments/tronc-commun-card.jpg", name: "tronc-commun-card.jpg", altKey: "troncCommun" },
  { src: "/images/departments/physique-card.jpg", name: "physique-card.jpg", altKey: "physique" },
  { src: "/images/departments/chimie-card.jpg", name: "chimie-card.jpg", altKey: "chimie" },
  { src: "/images/departments/biologie-card.jpg", name: "biologie-card.jpg", altKey: "biologie" },
  { src: "/images/departments/agronomie-card.jpg", name: "agronomie-card.jpg", altKey: "agronomie" },
  { src: "/images/departments/staps-card.jpg", name: "staps-card.jpg", altKey: "staps" },
  { src: "/images/news/calendrier.jpg", name: "calendrier.jpg", altKey: "calendrier" },
  { src: "/images/news/mobilite.jpg", name: "mobilite.jpg", altKey: "mobilite" },
  { src: "/images/news/seminaire.jpg", name: "seminaire.jpg", altKey: "seminaire" },
  { src: "/images/news/examens.jpg", name: "examens.jpg", altKey: "examens" },
  { src: "/images/news/ats.jpg", name: "ats.jpg", altKey: "ats" },
  { src: "/images/news/enseignants.jpg", name: "enseignants.jpg", altKey: "enseignants" },
  { src: "/images/news/etudiants.jpg", name: "etudiants.jpg", altKey: "etudiants" },
  { src: "/images/news/confia.jpg", name: "confia.jpg", altKey: "confia" },
];

export default function MediaView({ locale, messages }) {
  const [uploads, setUploads] = useState([]);
  const inputRef = useRef(null);

  const onFiles = (event) => {
    const files = Array.from(event.target.files || []).slice(0, 5);
    const next = files.map((file) => ({
      id: `${file.name}-${file.size}`,
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} ${t(messages, "admin.kb")}`,
      src: URL.createObjectURL(file),
    }));
    setUploads((current) => [...next, ...current]);
    toast.success(t(messages, "common.saved"));
    event.target.value = "";
  };

  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(value);
    } catch {
      toast.error(t(messages, "common.error"));
    }
  };

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.media")}
        subtitle={t(messages, "admin.form.fileUrl")}
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={onFiles}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-semibold text-brand-950 transition-colors hover:bg-gold-400"
            >
              <ImagePlus aria-hidden="true" className="size-3.5" />
              {t(messages, "common.create")}
            </button>
          </>
        }
      />

      {uploads.length ? (
        <div className="mb-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
            {t(messages, "admin.form.coverImage")} · {uploads.length}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {uploads.map((asset) => (
              <li key={asset.id} className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="relative aspect-[4/3] bg-surface-muted">
                  {/* Object URLs are client-only previews. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset.src} alt="" className="absolute inset-0 size-full object-cover" />
                </div>
                <div className="p-2">
                  <p className="truncate text-[11px] font-semibold text-ink">{asset.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[10px] text-muted/75">{asset.size}</span>
                    <button
                      type="button"
                      onClick={() => setUploads((current) => current.filter((item) => item.id !== asset.id))}
                      aria-label={t(messages, "common.delete")}
                      className="text-muted/75 hover:text-red-600"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <h2 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
        {t(messages, "admin.media")} <Badge tone="neutral">{assets.length}</Badge>
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {assets.map((asset) => {
          const alt = t(messages, `admin.mediaAlts.${asset.altKey}`);
          return (
          <li key={asset.src} className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="relative aspect-[4/3] bg-surface-muted">
              <Image
                src={asset.src}
                alt={alt}
                fill
                unoptimized
                sizes="(max-width: 768px) 50vw, 240px"
                className="object-cover"
              />
            </div>
            <div className="p-2.5">
              <p className="truncate text-[11px] font-semibold text-ink" dir="ltr">{asset.name}</p>
              <p className="mt-0.5 line-clamp-1 text-[10px] text-muted/75">{alt}</p>
              <button
                type="button"
                onClick={() => copy(asset.src)}
                className="mt-1.5 inline-flex min-h-11 items-center gap-1 text-[10px] font-semibold text-gold-700 transition-colors hover:text-brand-950"
              >
                <Copy aria-hidden="true" className="size-3" />
                {asset.src}
              </button>
            </div>
          </li>
          );
        })}
      </ul>
    </>
  );
}
