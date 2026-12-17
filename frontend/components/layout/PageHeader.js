import Breadcrumbs from "@/components/layout/Breadcrumbs";

export default function PageHeader({
  locale,
  messages,
  eyebrow,
  title,
  subtitle,
  breadcrumbs = [],
  accentColor,
  children,
}) {
  return (
    <div
      className="relative overflow-hidden border-b border-brand-100 bg-gradient-to-b from-brand-50 to-white"
      style={accentColor ? { "--accent": accentColor } : undefined}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-brand-200/30 blur-2xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs
          locale={locale}
          items={breadcrumbs}
          homeLabel={
            locale === "ar" ? "الرئيسية" : locale === "en" ? "Home" : "Accueil"
          }
        />
        <div className="mt-5 max-w-3xl">
          {eyebrow ? (
            <p
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={accentColor ? { color: accentColor } : { color: "var(--color-brand-600)" }}
            >
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-2 text-3xl font-black tracking-tight text-brand-950 sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 text-base leading-relaxed text-slate-600">{subtitle}</p>
          ) : null}
        </div>
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </div>
  );
}
