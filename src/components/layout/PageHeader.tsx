import type { ReactNode } from "react";

interface PageHeaderProps {
  badge?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  backLink?: ReactNode;
  maxWidth?: "4xl" | "6xl";
}

export function PageHeader({
  badge,
  title,
  description,
  actions,
  backLink,
  maxWidth = "6xl",
}: PageHeaderProps) {
  const widthClass = maxWidth === "4xl" ? "max-w-4xl" : "max-w-6xl";

  return (
    <section className="sigap-page-band">
      <div className={`mx-auto ${widthClass} px-4 py-8 sm:px-6 sm:py-10`}>
        {backLink && <div className="mb-4">{backLink}</div>}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-3xl">
            {badge && (
              <span className="inline-flex items-center gap-2 rounded-full border border-sigap-teal/20 bg-sigap-mint/85 px-3 py-1 text-xs font-semibold text-sigap-teal dark:border-teal-800/80 dark:bg-teal-950/70 dark:text-teal-300">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-sigap-teal dark:bg-teal-400"
                  aria-hidden="true"
                />
                {badge}
              </span>
            )}

            <h1
              className={`${badge ? "mt-3 " : ""}text-2xl font-extrabold tracking-tight text-sigap-navy sm:text-3xl lg:text-[2.125rem] lg:leading-tight dark:text-white`}
            >
              {title}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {description}
            </p>
          </div>

          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
