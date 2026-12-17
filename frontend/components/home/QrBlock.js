"use client";

import { QRCodeSVG } from "qrcode.react";
import { Smartphone } from "lucide-react";
import Button from "@/components/ui/Button";

export default function QrBlock({ url, locale, messages, title, text, cta }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-sm">
      <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            <Smartphone aria-hidden="true" className="size-3.5" />
            {title}
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">{text}</p>
          <Button href={url} className="mt-5" size="sm">
            {cta}
          </Button>
        </div>
        <div className="justify-self-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div role="img" aria-label={title}>
            <QRCodeSVG
              value={url}
              size={148}
              level="H"
              bgColor="#ffffff"
              fgColor="#0f2167"
              marginSize={2}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
