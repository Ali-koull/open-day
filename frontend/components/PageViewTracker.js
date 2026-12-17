"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordPageView, recordQrScan } from "@/lib/api";

const LOCALES = new Set(["fr", "ar", "en"]);

function deviceKind() {
  if (window.innerWidth < 768) return "mobile";
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
}

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || /\/admin(\/|$)/.test(pathname)) return;
    const locale = pathname.split("/")[1];
    if (!LOCALES.has(locale)) return;
    recordPageView({ path: pathname, locale, device: deviceKind() });

    const params = new URLSearchParams(window.location.search);
    if (params.get("src") === "qr" && !window.sessionStorage.getItem("odp_qr_counted")) {
      window.sessionStorage.setItem("odp_qr_counted", "1");
      recordQrScan();
    }
  }, [pathname]);

  return null;
}
