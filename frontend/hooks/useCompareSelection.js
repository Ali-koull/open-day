"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "odp_compare";
const MAX = 3;
const EVENT = "odp-compare-change";

function read() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function write(slugs) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  window.dispatchEvent(new Event(EVENT));
}

export function useCompareSelection() {
  const [selected, setSelected] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(read());
     
    setReady(true);
    const sync = () => setSelected(read());
    window.addEventListener("storage", sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);

  const toggle = useCallback((slug) => {
    const current = read();
    if (current.includes(slug)) {
      write(current.filter((item) => item !== slug));
      return { ok: true, selected: false };
    }
    if (current.length >= MAX) {
      return { ok: false, selected: false, reason: "limit" };
    }
    write([...current, slug]);
    return { ok: true, selected: true };
  }, []);

  const remove = useCallback((slug) => {
    write(read().filter((item) => item !== slug));
  }, []);

  const clear = useCallback(() => write([]), []);

  return { selected, ready, toggle, remove, clear, max: MAX };
}
