"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Field, inputClass } from "@/components/admin/Field";
import Button from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const subscribe = () => () => {};

export default function QrView({ locale, messages }) {
  const fallback = process.env.NEXT_PUBLIC_SITE_URL || "https://portal.umbb.dz";
  const origin = useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => fallback,
  );
  const [customUrl, setCustomUrl] = useState(null);
  const svgWrapRef = useRef(null);
  const canvasRef = useRef(null);

  const value = customUrl || `${origin}/${locale}`;

  const downloadSvg = () => {
    const svg = svgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    trigger(blob, "qr-portail.svg");
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) trigger(blob, "qr-portail.png");
    }, "image/png");
  };

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.qr.title")}
        subtitle={t(messages, "admin.qr.subtitle")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={downloadSvg}>
              <Download aria-hidden="true" className="size-4" />
              {t(messages, "admin.qr.downloadSvg")}
            </Button>
            <Button size="sm" onClick={downloadPng}>
              <Download aria-hidden="true" className="size-4" />
              {t(messages, "admin.qr.downloadPng")}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div ref={svgWrapRef} className="mx-auto grid w-fit place-items-center rounded-2xl border border-line bg-surface p-6">
            <QRCodeSVG value={value} size={240} level="M" includeMargin={false} bgColor="#ffffff" fgColor="#0b1f3a" />
          </div>
          <div className="hidden">
            <QRCodeCanvas ref={canvasRef} value={value} size={1024} level="M" bgColor="#ffffff" fgColor="#0b1f3a" />
          </div>
          <p className="mt-4 break-all text-center text-xs text-muted" dir="ltr">
            {value}
          </p>
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <Field id="qr-url" label={t(messages, "admin.qr.publicUrl")} hint={t(messages, "admin.qr.subtitle")}>
            <input
              id="qr-url"
              type="url"
              dir="ltr"
              value={value}
              onChange={(event) => setCustomUrl(event.target.value)}
              className={inputClass()}
            />
          </Field>
          <div className="rounded-xl bg-ivory p-4 text-sm leading-relaxed text-muted">
            <p className="font-semibold text-ink">{t(messages, "admin.qr.preview")}</p>
            <ul className="mt-2 space-y-1 text-xs">
              <li>· {t(messages, "home.qrTitle")}</li>
              <li>· {t(messages, "home.qrText")}</li>
            </ul>
          </div>
          <Link
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold-700 transition-colors hover:text-brand-950"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            {t(messages, "common.discover")}
          </Link>
        </section>
      </div>
    </>
  );
}

function trigger(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
