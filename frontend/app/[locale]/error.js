"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle } from "lucide-react";

const copy = {
  fr: {
    title: "Quelque chose ne s'est pas bien passé",
    text: "Une erreur inattendue est survenue. Vous pouvez réessayer ou revenir à l'accueil.",
    retry: "Réessayer",
    home: "Retour à l'accueil",
  },
  ar: {
    title: "حدث خطأ غير متوقع",
    text: "حدث خطأ غير متوقع. يمكنك إعادة المحاولة أو العودة إلى الرئيسية.",
    retry: "إعادة المحاولة",
    home: "العودة إلى الرئيسية",
  },
  en: {
    title: "Something went wrong",
    text: "An unexpected error occurred. You can try again or return home.",
    retry: "Try again",
    home: "Back to home",
  },
};

export default function ErrorPage({ error, reset }) {
  const pathname = usePathname();
  const locale = ["fr", "ar", "en"].find((item) => pathname?.startsWith(`/${item}`)) || "fr";
  const labels = copy[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle aria-hidden="true" className="size-7" />
      </span>
      <h1 className="text-2xl font-extrabold text-brand-950">{labels.title}</h1>
      <p className="text-sm leading-relaxed text-slate-600">{labels.text}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
        >
          {labels.retry}
        </button>
        <Link
          href={`/${locale}`}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand-300"
        >
          {labels.home}
        </Link>
      </div>
    </div>
  );
}
