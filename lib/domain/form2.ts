import type { Form2SectionDef } from "./types";

/**
 * 様式2（経営計画書兼補助事業計画書①）の構成（SPEC §3.4）。
 * 順序・名称を厳密に一致させる。これがAI生成・編集UI・印刷の唯一の構成定義。
 */
export const FORM2_SECTIONS: Form2SectionDef[] = [
  // 経営計画パート
  {
    key: "company_overview",
    title: "企業概要",
    part: "management_plan",
    required: true,
    hint: "事業内容・沿革・主力商品やサービス・所在地・規模などの事実を簡潔に。数値は事業者の入力値のみ使用する。",
  },
  {
    key: "customer_needs_market",
    title: "顧客ニーズと市場の動向",
    part: "management_plan",
    required: true,
    hint: "対象顧客は誰で何を求めているか、商圏・市場や競合の動向。事業者が把握している事実に基づく。",
  },
  {
    key: "strengths",
    title: "自社や自社の提供する商品・サービスの強み",
    part: "management_plan",
    required: true,
    hint: "他社と差別化できる具体的な強み。汎用的な美文ではなく事業者固有の具体例を中心に据える。",
  },
  {
    key: "management_policy",
    title: "経営方針・目標と今後のプラン",
    part: "management_plan",
    required: true,
    hint: "強みを踏まえた経営方針・目標と、それを実現する今後のプラン。審査観点との整合を意識する。",
  },
  // 補助事業計画パート
  {
    key: "project_name",
    title: "補助事業で行う事業名",
    part: "subsidy_plan",
    required: true,
    maxLength: 30,
    hint: "30文字以内・必須。取組の核を端的に表す事業名。",
  },
  {
    key: "sales_channel",
    title: "販路開拓等（生産性向上）の取組内容",
    part: "subsidy_plan",
    required: true,
    hint: "補助事業で行う販路開拓・生産性向上の具体的な取組。経営課題と整合し、具体的・実現可能であること。",
  },
  {
    key: "efficiency",
    title: "業務効率化（生産性向上）の取組内容",
    part: "subsidy_plan",
    required: false,
    hint: "任意。業務効率化の取組があれば記載。なければ空欄でよい（創作しない）。",
  },
  {
    key: "effect",
    title: "補助事業の効果",
    part: "subsidy_plan",
    required: true,
    hint: "取組によって見込まれる効果。売上・客数などの数値は事業者の入力値がある場合のみ用いる。",
  },
];

/** セクションキーから定義を引く。 */
export function getForm2Section(key: string): Form2SectionDef | undefined {
  return FORM2_SECTIONS.find((s) => s.key === key);
}

/** 事業名（30字制限）のキー。UIのリアルタイム文字数表示で参照。 */
export const PROJECT_NAME_KEY = "project_name";
export const PROJECT_NAME_MAX_LENGTH = 30;

/**
 * 審査観点（SPEC §3.4）。生成・添削プロンプトとレビューAPIの共通基準。
 */
export const REVIEW_CRITERIA: { key: string; label: string; description: string }[] =
  [
    {
      key: "grasp_situation_strength",
      label: "経営状況・自社の強みの把握",
      description: "経営状況や自社の強みを適切に把握できているか。",
    },
    {
      key: "policy_from_strength",
      label: "強みを踏まえた経営方針・目標",
      description: "把握した強みを踏まえた経営方針・目標になっているか。",
    },
    {
      key: "feasible_consistent",
      label: "取組の整合・具体性・実現性",
      description: "取組内容が経営課題と整合し、具体的かつ実現可能か。",
    },
  ];

/** 様式2ドラフトを文字数制約に照らして検証する（UI/印刷前チェック用）。 */
export function validateForm2Draft(draft: Record<string, string>): {
  sectionKey: string;
  message: string;
}[] {
  const errors: { sectionKey: string; message: string }[] = [];
  for (const section of FORM2_SECTIONS) {
    const value = (draft[section.key] ?? "").trim();
    if (section.required && value.length === 0) {
      errors.push({
        sectionKey: section.key,
        message: `「${section.title}」は必須です。`,
      });
    }
    if (section.maxLength && value.length > section.maxLength) {
      errors.push({
        sectionKey: section.key,
        message: `「${section.title}」は${section.maxLength}文字以内にしてください（現在${value.length}文字）。`,
      });
    }
  }
  return errors;
}
