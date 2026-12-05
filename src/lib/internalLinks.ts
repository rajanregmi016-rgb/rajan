/**
 * Internal linking helpers (on-page SEO).
 *
 * Everything here is derived from existing data (tools, guides, Nepali pages),
 * so new tools and guides are linked automatically without editing this file.
 */
import { GUIDES_LIST, type Guide } from "@/data/guides";
import { NE_SLUGS } from "@/data/ne";
import { getTool, toolsInCategory, type Tool } from "@/lib/tools";

export interface SeeAlsoLink {
  href: string;
  label: string;
  note?: string;
  lang?: string;
}

/** Guides that point at this tool in their "Tools for this guide" list. */
export function guidesForTool(slug: string): Guide[] {
  return GUIDES_LIST.filter((g) => g.related?.some((r) => r.href === `/${slug}`));
}

/** Guides that point at any tool in a category. */
export function guidesForCategory(catSlug: string): Guide[] {
  const slugs = new Set(toolsInCategory(catSlug).map((t) => `/${t.slug}`));
  return GUIDES_LIST.filter((g) => g.related?.some((r) => slugs.has(r.href)));
}

/** Tools a guide links to, resolved to real tool records (skips any that no longer exist). */
export function toolsForGuide(g: Guide): Tool[] {
  return (g.related ?? [])
    .map((r) => getTool(r.href.replace(/^\//, "")))
    .filter((t): t is Tool => Boolean(t));
}

/**
 * Other tools in the same category, starting right after this one and wrapping
 * around. Every tool in a category then receives the same number of links,
 * instead of the first few tools getting all of them.
 */
export function siblingsInCategory(tool: Tool, exclude: string[], count = 5): Tool[] {
  const list = toolsInCategory(tool.category);
  const i = list.findIndex((t) => t.slug === tool.slug);
  const out: Tool[] = [];
  for (let k = 1; k < list.length && out.length < count; k++) {
    const t = list[(i + k) % list.length];
    if (t.slug !== tool.slug && !exclude.includes(t.slug)) out.push(t);
  }
  return out;
}

const FX_TOOLS = new Set(["usd-to-npr", "currency-converter-nepal"]);
const GOLD_TOOLS = new Set(["gold-price-in-nepal", "tola-to-gram-converter"]);

/** Hub pages, guides and the Nepali version that belong next to a tool. */
export function seeAlsoForTool(tool: Tool): SeeAlsoLink[] {
  const links: SeeAlsoLink[] = [];
  if (FX_TOOLS.has(tool.slug)) {
    links.push({ href: "/exchange-rate", label: "NRB exchange rate history", note: "Official rate for any past date" });
  }
  if (GOLD_TOOLS.has(tool.slug) || tool.category === "gold-silver-price") {
    links.push({ href: "/gold-price", label: "Gold price history in Nepal", note: "Daily FENEGOSIDA rates" });
  }
  if (tool.slug === "gold-price-in-nepal" || FX_TOOLS.has(tool.slug) || tool.slug === "aaja-ko-miti") {
    links.push({ href: "/widgets", label: "Free widget for your website", note: "Show this rate on your own site" });
  }
  for (const g of guidesForTool(tool.slug)) {
    links.push({ href: `/guides/${g.slug}`, label: g.title, note: "Guide" });
  }
  if (NE_SLUGS.has(tool.slug)) {
    links.push({ href: `/ne/${tool.slug}`, label: "यो पेज नेपालीमा पढ्नुहोस्", note: "Nepali version", lang: "ne" });
  }
  return links;
}
