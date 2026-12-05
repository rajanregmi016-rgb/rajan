"use client";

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

export default function MoreFormulaTool({ id, rates }: { id: string; rates?: RatesData }) {
  const cfg = MORE_CONFIGS[id];
  if (!cfg) return null;
  return <FormulaView config={cfg} rates={rates} />;
}
