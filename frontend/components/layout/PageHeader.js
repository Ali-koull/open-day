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
      className="relative overflow-hidden border-b border-line bg-gradient-to-b from-ivory to-white"
      style={accentColor ? { "--accent": accentColor } : undefined}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-28 size-80 rounded-full border-[28px] border-gold-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-40 top-10 size-24 rounded-full bg-brand-900/[0.04]"
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-8 lg:px-8">
        <Breadcrumbs
          locale={locale}
          items={breadcrumbs}
          homeLabel={
            locale === "ar" ? "الرئيسية" : locale === "en" ? "Home" : "Accueil"
          }
        />
        <div className="mt-5 max-w-3xl sm:mt-7">
          {eyebrow ? (
            <p
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{
                color: accentColor || "var(--color-gold-text)",
              }}
            >
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight text-brand-950 sm:text-4xl lg:text-[2.6rem]">
            {title}
          </h1>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-16 rounded-full"
            style={{ backgroundColor: accentColor || "var(--color-gold-500)" }}
          />
          {subtitle ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {subtitle}
            </p>
          ) : null}
        </div>
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </div>
  );
}
