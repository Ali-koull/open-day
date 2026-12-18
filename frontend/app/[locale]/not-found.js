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
      <span className="grid size-14 place-items-center rounded-2xl border border-brand-200/80 bg-brand-50 text-brand-800">
        <FileQuestion aria-hidden="true" className="size-6" />
      </span>
      <p className="font-serif text-7xl font-bold leading-none text-gold-700" aria-hidden="true">
        404
      </p>
      <h1 className="font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
        {labels.title}
      </h1>
      <p className="text-sm leading-relaxed text-muted">{labels.text}</p>
      <Link
        href={`/${locale}`}
        className="focus-on-gold mt-2 inline-flex min-h-11 items-center rounded-lg bg-gold-500 px-5 text-sm font-bold text-brand-950 transition-colors hover:bg-gold-400"
      >
        {labels.home}
      </Link>
    </div>
  );
}
