import type { Subsidy } from "@/lib/domain/types";
import subsidiesJson from "./subsidies.json";

/** 補助金マスタ（SPEC §6.1）。金額・日程・要件はこのデータに外出しする。 */
export const SUBSIDIES: Subsidy[] = subsidiesJson as Subsidy[];

/** 持続化補助金（様式2ドラフト生成の主対象）のID。 */
export const JIZOKUKA_ID = "jizokuka_r20";

export function getSubsidy(id: string): Subsidy | undefined {
  return SUBSIDIES.find((s) => s.id === id);
}

/** 様式2ドラフト生成に対応する制度を返す。 */
export function getDraftableSubsidies(): Subsidy[] {
  return SUBSIDIES.filter((s) => s.program?.supportsForm2Draft);
}
