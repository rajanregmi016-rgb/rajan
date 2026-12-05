import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SeeAlsoLink } from "@/lib/internalLinks";

/** A short list of contextual links to related pages (hubs, guides, Nepali versions). */
export default function SeeAlso({ links, title = "See also", className = "" }: { links: SeeAlsoLink[]; title?: string; className?: string }) {
  if (!links.length) return null;
  return (
    <nav aria-label={title} className={`rounded-2xl border border-ink-200 bg-white p-5 dark:border-ink-800 dark:bg-ink-900 ${className}`}>
      <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} hrefLang={l.lang} lang={l.lang} className={`group inline-flex items-start gap-2 text-[15px] font-semibold text-brand-700 hover:underline dark:text-brand-300 ${l.lang === "ne" ? "devanagari" : ""}`}>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
              <span>
                {l.label}
                {l.note && <span className="ml-2 text-[13px] font-normal text-ink-500" lang="en">{l.note}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
