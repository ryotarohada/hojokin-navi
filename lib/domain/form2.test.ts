import { describe, it, expect } from "vitest";
import {
  FORM2_SECTIONS,
  PROJECT_NAME_MAX_LENGTH,
  getForm2Section,
  validateForm2Draft,
} from "./form2";

describe("FORM2_SECTIONS（SPEC §3.4 構成の厳密一致）", () => {
  it("経営計画パートは4項目で順序・名称が一致する", () => {
    const mgmt = FORM2_SECTIONS.filter((s) => s.part === "management_plan");
    expect(mgmt.map((s) => s.title)).toEqual([
      "企業概要",
      "顧客ニーズと市場の動向",
      "自社や自社の提供する商品・サービスの強み",
      "経営方針・目標と今後のプラン",
    ]);
  });
  it("補助事業計画パートは4項目で順序・名称が一致する", () => {
    const plan = FORM2_SECTIONS.filter((s) => s.part === "subsidy_plan");
    expect(plan.map((s) => s.title)).toEqual([
      "補助事業で行う事業名",
      "販路開拓等（生産性向上）の取組内容",
      "業務効率化（生産性向上）の取組内容",
      "補助事業の効果",
    ]);
  });
  it("事業名は30文字以内・必須", () => {
    const projectName = getForm2Section("project_name");
    expect(projectName?.required).toBe(true);
    expect(projectName?.maxLength).toBe(PROJECT_NAME_MAX_LENGTH);
    expect(PROJECT_NAME_MAX_LENGTH).toBe(30);
  });
  it("業務効率化は任意", () => {
    expect(getForm2Section("efficiency")?.required).toBe(false);
  });
});

describe("validateForm2Draft", () => {
  const valid = {
    company_overview: "福山市でカフェを営む個人事業主。",
    customer_needs_market: "近隣の常連と観光客が中心。",
    strengths: "自家焙煎の豆と地域食材を使ったメニュー。",
    management_policy: "新規客を増やし売上を安定させる。",
    project_name: "自家焙煎を活かした新規客向け情報発信と店頭体験の強化",
    sales_channel: "SNS広告と店頭POPで新規客を誘導する。",
    efficiency: "",
    effect: "新規来店の増加による売上向上。",
  };

  it("妥当なドラフトはエラーなし", () => {
    expect(validateForm2Draft(valid)).toEqual([]);
  });

  it("必須項目が空ならエラー", () => {
    const errs = validateForm2Draft({ ...valid, strengths: "" });
    expect(errs.some((e) => e.sectionKey === "strengths")).toBe(true);
  });

  it("事業名が30字超ならエラー", () => {
    const errs = validateForm2Draft({
      ...valid,
      project_name: "あ".repeat(31),
    });
    expect(errs.some((e) => e.sectionKey === "project_name")).toBe(true);
  });

  it("任意項目（業務効率化）が空でもエラーにならない", () => {
    const errs = validateForm2Draft({ ...valid, efficiency: "" });
    expect(errs.some((e) => e.sectionKey === "efficiency")).toBe(false);
  });
});
