"use client";

import { useEffect, useState } from "react";
import { FormulaView, type FormulaConfig } from "@/components/tools/formulaEngine";
import type { RatesData } from "@/lib/rates";
import { MONEY_CONFIGS } from "@/components/tools/more/money";
import { HEALTH_CONFIGS } from "@/components/tools/more/health";
import { EDU_CONFIGS } from "@/components/tools/more/edu";
import { DATE_CONFIGS } from "@/components/tools/more/dates";
import { HOME_CONFIGS } from "@/components/tools/more/home";

/** Calculators added in the 2026-12 batch. Ids start with "x-" (componentKey "f:x-<name>"). */
const MORE_CONFIGS: Record<string, FormulaConfig> = {
  ...MONEY_CONFIGS,
  ...HEALTH_CONFIGS,
  ...EDU_CONFIGS,
  ...DATE_CONFIGS,
  ...HOME_CONFIGS,
};

/**
 * Calculators whose first result depends on today's date. Pages are built ahead
 * of time, so these render after the page loads in the browser; otherwise the
 * build day's date would be baked in and React would report a hydration error.
 */
const DATE_DEPENDENT = new Set([
  "x-byaj", "x-nepalSambat", "x-workingDays", "x-weekNum", "x-eligibility", "x-bsBirthday",
  "x-vaccine", "x-bloodDonation", "x-dateWords", "x-weightLoss",
]);

export default function MoreFormulaTool({ id, rates }: { id: string; rates?: RatesData }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cfg = MORE_CONFIGS[id];
  if (!cfg) return null;
  if (DATE_DEPENDENT.has(id) && !mounted) {
    return <div className="card min-h-[260px] animate-pulse p-5 shadow-tool sm:p-8" aria-busy="true" aria-label="Loading calculator" />;
  }
  return <FormulaView config={cfg} rates={rates} />;
}
