import type { KelompokSasaran } from "@/lib/constants";

export interface KelompokAccentTheme {
  id: KelompokSasaran;
  activeCardClass: string;
  dotClass: string;
  badgeClass: string;
  barFillClass: string;
  chartBarClass: string;
  statBorderClass: string;
  iconBoxClass: string;
}

export const KELOMPOK_ACCENT_THEMES: Record<KelompokSasaran, KelompokAccentTheme> = {
  catin: {
    id: "catin",
    activeCardClass:
      "border-sigap-teal bg-sigap-teal text-white shadow-[0_6px_18px_-8px_rgba(8,127,115,0.55)] dark:border-teal-500 dark:bg-teal-600",
    dotClass: "bg-sigap-teal dark:bg-teal-400",
    badgeClass:
      "border-sigap-teal/25 bg-sigap-mint text-sigap-teal dark:border-teal-800 dark:bg-teal-950/70 dark:text-teal-300",
    barFillClass:
      "bg-gradient-to-r from-sigap-teal to-[#0FA494] dark:from-teal-500 dark:to-teal-300",
    chartBarClass:
      "bg-gradient-to-t from-sigap-teal to-[#12A696] dark:from-teal-600 dark:to-teal-400",
    statBorderClass: "bg-sigap-teal dark:bg-teal-500",
    iconBoxClass: "bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300",
  },
  bumil: {
    id: "bumil",
    activeCardClass:
      "border-[#1C5D99] bg-[#1C5D99] text-white shadow-[0_6px_18px_-8px_rgba(28,93,153,0.5)] dark:border-sky-500 dark:bg-sky-700",
    dotClass: "bg-[#1C5D99] dark:bg-sky-400",
    badgeClass:
      "border-sky-200 bg-sigap-blue text-[#1C5D99] dark:border-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
    barFillClass:
      "bg-gradient-to-r from-[#1C5D99] to-[#2B82C9] dark:from-sky-600 dark:to-sky-400",
    chartBarClass:
      "bg-gradient-to-t from-[#1C5D99] to-[#2B82C9] dark:from-sky-600 dark:to-sky-400",
    statBorderClass: "bg-[#1C5D99] dark:bg-sky-500",
    iconBoxClass: "bg-sigap-blue text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300",
  },
  pasca_salin: {
    id: "pasca_salin",
    activeCardClass:
      "border-emerald-700 bg-emerald-700 text-white shadow-[0_6px_18px_-8px_rgba(4,120,87,0.5)] dark:border-emerald-500 dark:bg-emerald-600",
    dotClass: "bg-emerald-700 dark:bg-emerald-400",
    badgeClass:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
    barFillClass:
      "bg-gradient-to-r from-emerald-700 to-emerald-500 dark:from-emerald-600 dark:to-emerald-400",
    chartBarClass:
      "bg-gradient-to-t from-emerald-700 to-emerald-500 dark:from-emerald-600 dark:to-emerald-400",
    statBorderClass: "bg-emerald-700 dark:bg-emerald-500",
    iconBoxClass: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  baduta: {
    id: "baduta",
    activeCardClass:
      "border-sigap-navy bg-sigap-navy text-white shadow-[0_6px_18px_-8px_rgba(23,43,58,0.45)] dark:border-indigo-500 dark:bg-indigo-700",
    dotClass: "bg-sigap-navy dark:bg-indigo-400",
    badgeClass:
      "border-slate-300 bg-sigap-blue text-sigap-navy dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200",
    barFillClass:
      "bg-gradient-to-r from-sigap-navy to-[#2D5573] dark:from-indigo-600 dark:to-indigo-400",
    chartBarClass:
      "bg-gradient-to-t from-sigap-navy to-[#2D5573] dark:from-indigo-600 dark:to-indigo-400",
    statBorderClass: "bg-sigap-navy dark:bg-indigo-500",
    iconBoxClass: "bg-sigap-blue text-sigap-navy dark:bg-indigo-950/70 dark:text-indigo-300",
  },
};

export function getKelompokAccentTheme(kelompok: KelompokSasaran): KelompokAccentTheme {
  return KELOMPOK_ACCENT_THEMES[kelompok];
}
