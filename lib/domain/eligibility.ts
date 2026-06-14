import type {
  BasicInfo,
  EligibilityClass,
  EligibilityResult,
} from "./types";

/**
 * 小規模事業者の定義（SPEC §3.2）。
 * 「常時使用する従業員」の数で判定する。値は持続化補助金の制度定義（公募要領）に準拠。
 * 区分が難しいものは「製造業その他（20人以下）」に寄せる（SPEC §3.2 注記）。
 */
export const SMALL_BUSINESS_LIMITS: Record<
  EligibilityClass,
  { limit: number; label: string }
> = {
  commerce_service: { limit: 5, label: "商業・サービス業（宿泊業・娯楽業を除く）" },
  lodging_entertainment: { limit: 20, label: "宿泊業・娯楽業" },
  manufacturing_other: { limit: 20, label: "製造業・建設業・運送業・その他" },
};

/**
 * UIで選ばせる業種カテゴリ → 内部3区分のマッピング。
 * 「業種は日本標準産業分類の名称ではなく事業の実態で判断する」（SPEC §3.2）方針に沿い、
 * 事業者が選びやすい粒度の選択肢を用意する。
 */
export const BUSINESS_CATEGORIES: {
  value: string;
  label: string;
  eligibilityClass: EligibilityClass;
}[] = [
  { value: "retail", label: "小売業", eligibilityClass: "commerce_service" },
  { value: "wholesale", label: "卸売業", eligibilityClass: "commerce_service" },
  { value: "food", label: "飲食業（カフェ・飲食店など）", eligibilityClass: "commerce_service" },
  { value: "service", label: "サービス業（理美容・教室・士業など）", eligibilityClass: "commerce_service" },
  { value: "lodging", label: "宿泊業（旅館・ホテルなど）", eligibilityClass: "lodging_entertainment" },
  { value: "entertainment", label: "娯楽業（遊技場・興行など）", eligibilityClass: "lodging_entertainment" },
  { value: "manufacturing", label: "製造業", eligibilityClass: "manufacturing_other" },
  { value: "construction", label: "建設業", eligibilityClass: "manufacturing_other" },
  { value: "transport", label: "運送業", eligibilityClass: "manufacturing_other" },
  { value: "other", label: "その他（区分が難しい場合）", eligibilityClass: "manufacturing_other" },
];

/** 業種カテゴリ値から内部区分を引く。未知の値は安全側（製造業その他）に寄せる。 */
export function resolveEligibilityClass(
  businessCategory: string,
): EligibilityClass {
  const found = BUSINESS_CATEGORIES.find((c) => c.value === businessCategory);
  return found?.eligibilityClass ?? "manufacturing_other";
}

/**
 * 小規模事業者の該当判定（SPEC §3.2）。
 * 純関数。[2] で従業員数入力時点に即時判定するために使う。
 */
export function judgeSmallBusiness(input: {
  businessCategory: string;
  employeeCount: number;
}): EligibilityResult {
  const eligibilityClass = resolveEligibilityClass(input.businessCategory);
  const { limit, label } = SMALL_BUSINESS_LIMITS[eligibilityClass];
  const eligible =
    Number.isFinite(input.employeeCount) &&
    input.employeeCount >= 0 &&
    input.employeeCount <= limit;

  const reason = eligible
    ? `${label}は常時使用する従業員が${limit}人以下なら小規模事業者に該当します（入力：${input.employeeCount}人）。`
    : `${label}の小規模事業者の上限は${limit}人以下です。入力された${input.employeeCount}人は上限を超えるため該当しません。`;

  return { eligible, eligibilityClass, limit, reason };
}

/** BasicInfo からまとめて判定するヘルパ。 */
export function judgeFromBasicInfo(basic: BasicInfo): EligibilityResult {
  return judgeSmallBusiness({
    businessCategory: basic.businessCategory,
    employeeCount: basic.employeeCount,
  });
}
