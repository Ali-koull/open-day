"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Landmark } from "lucide-react";
import DepartmentCard from "@/components/home/DepartmentCard";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function FacultyHub({ departments, faculty, locale, messages }) {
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

  const half = Math.ceil(departments.length / 2);
  const leftDepartments = departments.slice(0, half);
  const rightDepartments = departments.slice(half);
  const buildingProps = {
    locale,
    messages,
    image: faculty?.buildingImage || "/images/campus/campus-dean.jpg",
    departmentCount: departments.length,
  };

  return (
    <section aria-labelledby="hub-title" id="faculty-hub" className="scroll-mt-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">{t(messages, "home.hubEyebrow")}</p>
        <h2
          id="hub-title"
          className="mt-3 font-serif text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl"
        >
          {t(messages, "home.hubTitle")}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted">
          {t(messages, "home.hubSubtitle")}
        </p>
      </div>

      {departments.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center text-sm text-muted">
          {t(messages, "common.empty")}
        </p>
      ) : (
        <>
          {/* Mobile: building banner + vertical connected list */}
          <div className="mt-10 md:hidden">
            <BuildingCard {...buildingProps} buildingRef={buildingRef} compact />
            <ul className="relative ms-2 mt-6 space-y-3 border-s-2 border-gold-300/70 ps-5">
              {departments.map((department) => (
                <li key={department.slug} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -start-[25px] top-8 size-2.5 rounded-full ring-4 ring-ivory"
                    style={{ backgroundColor: department.accentColor }}
                  />
                  <DepartmentCard department={department} locale={locale} messages={messages} />
                </li>
              ))}
            </ul>
          </div>

          {/* Tablet: building + grid */}
          <div className="mt-10 hidden md:block lg:hidden">
            <BuildingCard {...buildingProps} buildingRef={buildingRef} compact />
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

          {/* Desktop: two symmetric columns around the faculty building */}
          <div ref={containerRef} className="relative mt-12 hidden lg:block">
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
                      opacity={isActive ? 1 : 0.4}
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

            <div className="relative z-10 grid grid-cols-[1fr_1.15fr_1fr] items-stretch gap-6">
              <div className="flex flex-col gap-4">
                {leftDepartments.map((department, index) => (
                  <DepartmentCard
                    key={department.slug}
                    department={department}
                    locale={locale}
                    messages={messages}
                    innerRef={(node) => {
                      cardRefs.current[index] = node;
                    }}
                    onActivate={setActive}
                    onDeactivate={() =>
                      setActive((current) => (current === department.slug ? null : current))
                    }
                  />
                ))}
              </div>

              <BuildingCard {...buildingProps} buildingRef={buildingRef} />

              <div className="flex flex-col gap-4">
                {rightDepartments.map((department, index) => (
                  <DepartmentCard
                    key={department.slug}
                    department={department}
                    locale={locale}
                    messages={messages}
                    innerRef={(node) => {
                      cardRefs.current[half + index] = node;
                    }}
                    onActivate={setActive}
                    onDeactivate={() =>
                      setActive((current) => (current === department.slug ? null : current))
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted">
            {t(messages, "home.facultySubLabel")}
          </p>
        </>
      )}
    </section>
  );
}

function BuildingCard({
  buildingRef,
  locale,
  messages,
  image,
  departmentCount,
  compact = false,
}) {
  return (
    <Link
      ref={buildingRef}
      href={`/${locale}/faculty`}
      aria-label={`${t(messages, "home.facultyLabel")} — ${t(messages, "home.hubFacultyCta")}`}
      className={cn(
        "group relative block overflow-hidden rounded-3xl border border-brand-200/70 bg-brand-950 text-white shadow-[var(--shadow-hub)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:-translate-y-0.5",
        compact ? "mx-auto w-full max-w-md" : "h-full min-h-[28rem]",
      )}
    >
      <div className={cn("relative w-full", compact ? "aspect-[16/9]" : "h-full min-h-[28rem]")}>
        <Image
          src={image}
          alt={t(messages, "home.hubBuildingAlt")}
          fill
          unoptimized
          sizes={compact ? "(max-width: 1024px) 90vw, 30vw" : "(max-width: 1280px) 36vw, 30vw"}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/55 to-brand-950/10"
        />
        <div className="absolute inset-x-0 top-0 p-4 sm:p-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-brand-950/60 px-3 py-1 text-[11px] font-bold text-gold-200 backdrop-blur">
            <Landmark aria-hidden="true" className="size-3.5" />
            {t(messages, "home.hubFounded")}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300 rtl:tracking-normal rtl:normal-case">
            {t(messages, "home.facultySubLabel")}
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold leading-tight text-white">
            {t(messages, "home.facultyLabel")}
          </p>
          <p className="mt-1 text-xs font-medium text-brand-100">
            {t(messages, "home.hubDeptCount", { count: departmentCount })}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-gold-300 transition-colors group-hover:text-gold-200">
            {t(messages, "home.hubFacultyCta")}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
