"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileQuestion } from "lucide-react";

const copy = {
  fr: {
    title: "Page introuvable",
    text: "La page que vous recherchez n'existe pas ou a été déplacée.",
    home: "Retour à l'accueil",
  },
  ar: {
    title: "الصفحة غير موجودة",
    text: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
    home: "العودة إلى الرئيسية",
  },
  en: {
    title: "Page not found",
    text: "The page you are looking for does not exist or has moved.",
    home: "Back to home",
  },
};

export default function NotFound() {
  const pathname = usePathname();
  const locale = ["fr", "ar", "en"].find((item) => pathname?.startsWith(`/${item}`)) || "fr";
  const labels = copy[locale];

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
        <FileQuestion aria-hidden="true" className="size-7" />
      </span>
      <p className="text-5xl font-black text-brand-200">404</p>
      <h1 className="text-2xl font-extrabold text-brand-950">{labels.title}</h1>
      <p className="text-sm leading-relaxed text-slate-600">{labels.text}</p>
      <Link
        href={`/${locale}`}
        className="mt-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
      >
        {labels.home}
      </Link>
    </div>
  );
}
