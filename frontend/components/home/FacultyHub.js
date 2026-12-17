"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import DepartmentCard from "@/components/home/DepartmentCard";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function FacultyHub({ departments, locale, messages }) {
  const containerRef = useRef(null);
  const buildingRef = useRef(null);
  const cardRefs = useRef([]);
  const [paths, setPaths] = useState([]);
  const [active, setActive] = useState(null);

  const compute = useCallback(() => {
    const container = containerRef.current;
    const building = buildingRef.current;
    if (!container || !building) return;
    if (typeof window === "undefined" || window.innerWidth < 1024) {
      setPaths([]);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const buildingRect = building.getBoundingClientRect();
    const centerX = buildingRect.left - containerRect.left + buildingRect.width / 2;
    const centerY = buildingRect.top - containerRect.top + buildingRect.height / 2;

    const next = departments
      .map((department, index) => {
        const card = cardRefs.current[index];
        if (!card) return null;
        const rect = card.getBoundingClientRect();
        const isStart = rect.left + rect.width / 2 < centerX;
        const startX = (isStart ? rect.right : rect.left) - containerRect.left;
        const startY = rect.top - containerRect.top + rect.height / 2;
        const endX = centerX + (isStart ? -buildingRect.width * 0.16 : buildingRect.width * 0.16);
        const endY = centerY;
        const controlX = startX + (endX - startX) * 0.55;
        return {
          slug: department.slug,
          color: department.accentColor,
          d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${controlX.toFixed(1)} ${startY.toFixed(
            1,
          )}, ${controlX.toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
          startX,
          startY,
        };
      })
      .filter(Boolean);

     
    setPaths(next);
  }, [departments]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    compute();
    const container = containerRef.current;
    let observer;
    if (container && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => compute());
      observer.observe(container);
    }
    const timer = setTimeout(compute, 350);
    window.addEventListener("resize", compute);
    window.addEventListener("load", compute);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
      window.removeEventListener("resize", compute);
      window.removeEventListener("load", compute);
    };
  }, [compute]);

  return (
    <section aria-labelledby="hub-title" id="faculty-hub" className="scroll-mt-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
          {t(messages, "home.hubEyebrow")}
        </p>
        <h2 id="hub-title" className="mt-2 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
          {t(messages, "home.hubTitle")}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {t(messages, "home.hubSubtitle")}
        </p>
      </div>

      {/* Mobile: building banner + vertical connected list */}
      <div className="mt-8 md:hidden">
        <BuildingCard buildingRef={buildingRef} locale={locale} messages={messages} compact />
        <ul className="relative mt-5 ms-3 space-y-3 border-s-2 border-brand-200 ps-5">
          {departments.map((department) => (
            <li key={department.slug} className="relative">
              <span
                aria-hidden="true"
                className="absolute -start-[26px] top-8 size-3 rounded-full border-2 border-white"
                style={{ backgroundColor: department.accentColor }}
              />
              <DepartmentCard department={department} locale={locale} messages={messages} />
            </li>
          ))}
        </ul>
      </div>

      {/* Tablet: building + grid */}
      <div className="mt-8 hidden md:block lg:hidden">
        <BuildingCard buildingRef={buildingRef} locale={locale} messages={messages} compact />
        <div className="mt-6 grid grid-cols-2 gap-4">
          {departments.map((department) => (
            <div key={department.slug} className="relative pt-4">
              <span
                aria-hidden="true"
                className="absolute start-1/2 top-0 h-4 w-0.5 -translate-x-1/2"
                style={{ backgroundColor: department.accentColor }}
              />
              <DepartmentCard department={department} locale={locale} messages={messages} />
            </div>
          ))}
        </div>
      </div>

      {/* Desktop: 3 columns with SVG connectors */}
      <div ref={containerRef} className="relative mt-10 hidden lg:block">
        <svg
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute inset-0 z-0 size-full overflow-visible"
        >
          {paths.map((path) => {
            const isActive = active === path.slug;
            return (
              <g key={path.slug}>
                <path
                  d={path.d}
                  fill="none"
                  stroke={path.color}
                  strokeWidth={isActive ? 4 : 2.5}
                  strokeLinecap="round"
                  opacity={isActive ? 1 : 0.45}
                  className="transition-all duration-200"
                />
                <circle
                  cx={path.startX}
                  cy={path.startY}
                  r={isActive ? 6 : 4}
                  fill={path.color}
                  opacity={isActive ? 1 : 0.7}
                  className="transition-all duration-200"
                />
              </g>
            );
          })}
        </svg>

        <div className="relative z-10 grid grid-cols-[1fr_1.1fr_1fr] items-center gap-6">
          <div className="flex flex-col gap-4">
            {departments.slice(0, 3).map((department, index) => (
              <DepartmentCard
                key={department.slug}
                department={department}
                locale={locale}
                messages={messages}
                innerRef={(node) => {
                  cardRefs.current[index] = node;
                }}
                onActivate={setActive}
                onDeactivate={() => setActive(null)}
              />
            ))}
          </div>

          <BuildingCard buildingRef={buildingRef} locale={locale} messages={messages} />

          <div className="flex flex-col gap-4">
            {departments.slice(3, 6).map((department, index) => (
              <DepartmentCard
                key={department.slug}
                department={department}
                locale={locale}
                messages={messages}
                innerRef={(node) => {
                  cardRefs.current[index + 3] = node;
                }}
                onActivate={setActive}
                onDeactivate={() => setActive(null)}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-slate-400">
        {t(messages, "home.facultySubLabel")}
      </p>
    </section>
  );
}

function BuildingCard({ buildingRef, locale, messages, compact = false }) {
  return (
    <div
      ref={buildingRef}
      className={cn(
        "relative mx-auto overflow-hidden rounded-3xl border border-brand-100 bg-brand-50 shadow-[var(--shadow-hub)]",
        compact ? "max-w-md" : "w-full",
      )}
    >
      <div className={cn("relative", compact ? "aspect-[16/9]" : "aspect-[4/3]")}>
        <Image
          src="/images/building.svg"
          alt={t(messages, "home.hubBuildingAlt")}
          fill
          unoptimized
          sizes="(max-width: 1024px) 90vw, 30vw"
          className="object-cover"
          priority={false}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent p-4 pt-12 text-white">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200">
            UMBB · Boumerdès
          </p>
          <p className="text-lg font-extrabold leading-tight">{t(messages, "home.facultyLabel")}</p>
          <p className="mt-0.5 text-[11px] text-brand-200">
            {localized(
              {
                fr: "6 départements · 18 formations",
                ar: "6 أقسام · 18 تكوينًا",
                en: "6 departments · 18 programs",
              },
              locale,
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
