"use client";

import { QRCodeSVG } from "qrcode.react";
import { ArrowUpRight, Smartphone } from "lucide-react";
import Button from "@/components/ui/Button";
import { t } from "@/lib/i18n";

export default function QrBlock({ url, messages, title, text, cta, ariaLabel }) {
  const label = ariaLabel || title;

  return (
    <section className="on-dark relative overflow-hidden rounded-3xl border border-gold-400/25 bg-brand-950 text-white shadow-[var(--shadow-elevated)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full border-[28px] border-gold-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -start-16 size-64 rounded-full bg-brand-800/40"
      />

      <div className="relative grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto] lg:p-10">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3 py-1 text-xs font-bold text-gold-200">
            <Smartphone aria-hidden="true" className="size-3.5" />
            {t(messages, "home.qrBadge")}
          </p>
          <h2 className="mt-4 font-serif text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-200 sm:text-base">
            {text}
          </p>
          <Button href={url} size="md" className="mt-6">
            {cta}
            <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          </Button>
        </div>

        <div className="justify-self-center rounded-3xl border border-gold-300/40 bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-5">
          <div role="img" aria-label={label}>
            <QRCodeSVG
              value={url}
              size={160}
              level="H"
              bgColor="#ffffff"
              fgColor="#0b2a4a"
              marginSize={2}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
