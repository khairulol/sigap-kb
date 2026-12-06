import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";

interface ComingSoonPageProps {
  title: string;
  stage: string;
  description: string;
}

export function ComingSoonPage({ title, stage, description }: ComingSoonPageProps) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
        <Construction className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
        {stage}
      </p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {description}
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
