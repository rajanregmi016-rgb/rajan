import { allTools, allCategories, toolsInCategory } from "@/lib/tools";

/**
 * The small slice of each tool that site search needs. The full tool records
 * (page text, FAQs, examples) are large, so the header loads this list from
 * /tool-index.json when someone starts searching instead of bundling every
 * tool's content into the JavaScript of every page.
 */
export type ToolIndexEntry = {
  slug: string;
  shortTitle: string;
  h1: string;
  h1Np: string;
  category: string;
  keywords: string[];
};

export function buildToolIndex(): ToolIndexEntry[] {
  return allTools().map(({ slug, shortTitle, h1, h1Np, category, keywords }) => ({ slug, shortTitle, h1, h1Np, category, keywords }));
}

/** Number of tools in each category, for the mobile menu. */
export function categoryCounts(): Record<string, number> {
  return Object.fromEntries(allCategories().map((c) => [c.slug, toolsInCategory(c.slug).length]));
}
