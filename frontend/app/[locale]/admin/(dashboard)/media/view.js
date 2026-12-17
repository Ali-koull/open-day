"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Copy, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Badge from "@/components/ui/Badge";
import { t } from "@/lib/i18n";

const assets = [
  { src: "/images/logo.svg", name: "logo.svg", alt: "Logo Faculté des Sciences" },
  { src: "/images/building.svg", name: "building.svg", alt: "Bâtiment de la Faculté" },
  { src: "/images/hero.svg", name: "hero.svg", alt: "Illustration d'accueil" },
  { src: "/images/dept-informatique.svg", name: "dept-informatique.svg", alt: "Département Informatique" },
  { src: "/images/dept-mathematiques.svg", name: "dept-mathematiques.svg", alt: "Département Mathématiques" },
  { src: "/images/dept-physique.svg", name: "dept-physique.svg", alt: "Département Physique" },
  { src: "/images/dept-chimie.svg", name: "dept-chimie.svg", alt: "Département Chimie" },
  { src: "/images/dept-biologie.svg", name: "dept-biologie.svg", alt: "Département Biologie" },
  { src: "/images/dept-sciences-terre.svg", name: "dept-sciences-terre.svg", alt: "Département Sciences de la Terre" },
  { src: "/images/news-open-day.svg", name: "news-open-day.svg", alt: "Actualité journée portes ouvertes" },
  { src: "/images/news-energy.svg", name: "news-energy.svg", alt: "Actualité énergie" },
  { src: "/images/news-clubs.svg", name: "news-clubs.svg", alt: "Actualité clubs scientifiques" },
  { src: "/images/news-registration.svg", name: "news-registration.svg", alt: "Actualité inscriptions" },
  { src: "/images/news-seminar.svg", name: "news-seminar.svg", alt: "Actualité séminaire" },
];

export default function MediaView({ locale, messages }) {
  const [uploads, setUploads] = useState([]);
  const inputRef = useRef(null);

  const onFiles = (event) => {
    const files = Array.from(event.target.files || []).slice(0, 5);
    const next = files.map((file) => ({
      id: `${file.name}-${file.size}`,
      name: file.name,
      size: `${Math.round(file.size / 1024)} Ko`,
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-800"
            >
              <ImagePlus aria-hidden="true" className="size-3.5" />
              {t(messages, "common.create")}
            </button>
          </>
        }
      />

      {uploads.length ? (
        <div className="mb-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            {t(messages, "admin.form.coverImage")} · {uploads.length}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {uploads.map((asset) => (
              <li key={asset.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="relative aspect-[4/3] bg-slate-100">
                  {/* Object URLs are client-only previews. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset.src} alt="" className="absolute inset-0 size-full object-cover" />
                </div>
                <div className="p-2">
                  <p className="truncate text-[11px] font-semibold text-slate-700">{asset.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">{asset.size}</span>
                    <button
                      type="button"
                      onClick={() => setUploads((current) => current.filter((item) => item.id !== asset.id))}
                      aria-label={t(messages, "common.delete")}
                      className="text-slate-400 hover:text-red-600"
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

      <h2 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
        {t(messages, "admin.media")} <Badge tone="neutral">{assets.length}</Badge>
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {assets.map((asset) => (
          <li key={asset.src} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="relative aspect-[4/3] bg-slate-100">
              <Image
                src={asset.src}
                alt={asset.alt}
                fill
                unoptimized
                sizes="(max-width: 768px) 50vw, 240px"
                className="object-cover"
              />
            </div>
            <div className="p-2.5">
              <p className="truncate text-[11px] font-semibold text-slate-700" dir="ltr">{asset.name}</p>
              <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">{asset.alt}</p>
              <button
                type="button"
                onClick={() => copy(asset.src)}
                className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-brand-600 hover:text-brand-800"
              >
                <Copy aria-hidden="true" className="size-3" />
                {asset.src}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
