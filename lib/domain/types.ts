/**
 * ドメイン共通の型定義（SPEC §3 / §6）。
 * 金額・日程・要件など年度・公募回で変わる値はここ（型）には持たせず、
 * lib/data/subsidies.json と RAG コーパスに外出しする（SPEC §3 冒頭）。
 */

/** 補助金の実施主体（SPEC §3.5 / §6.1）。 */
export type Authority = "国" | "福山市" | "広島県";

/** 小規模事業者判定のための内部3区分（SPEC §3.2）。 */
export type EligibilityClass =
  | "commerce_service" // 商業・サービス業（宿泊・娯楽を除く）：5人以下
  | "lodging_entertainment" // 宿泊業・娯楽業：20人以下
  | "manufacturing_other"; // 製造業・建設業・運送業・その他：20人以下

/** 法人/個人の別。 */
export type OrgType = "corporation" | "individual";

/** [2] 基本情報入力。 */
export interface BasicInfo {
  /** 事業の実態に基づく業種カテゴリ（UI選択値）。 */
  businessCategory: string;
  /** 常時使用する従業員数（SPEC §3.2 はこの数で判定）。 */
  employeeCount: number;
  /** 所在地（市区町村）。福山ローカル補助金の併用提示に使用。 */
  municipality: string;
  /** 法人/個人。 */
  orgType: OrgType;
}

/** 小規模事業者該当判定の結果（SPEC §3.2）。 */
export interface EligibilityResult {
  eligible: boolean;
  /** 判定に用いた内部区分。 */
  eligibilityClass: EligibilityClass;
  /** 当該区分の従業員数上限。 */
  limit: number;
  /** 判定理由（画面表示用の平易な文）。 */
  reason: string;
}

/** 補助金マスタ1件（SPEC §6.1）。 */
export interface Subsidy {
  id: string;
  name: string;
  authority: Authority;
  /** 一文概要。 */
  summary: string;
  /** 販路開拓・設備・省エネ・創業 等の取組タグ（診断のマッチに使用）。 */
  target_tags: string[];
  /** 補助上限（表示用の文字列。例: "50万円（特例で上乗せ）"）。 */
  subsidy_cap: string;
  /** 補助率（表示用の文字列。例: "2/3"）。 */
  subsidy_rate: string;
  /** 対象者・対象経費に関する注記。 */
  eligibility_note: string;
  /** 問い合わせ先。 */
  contact: string;
  /** 申請方法・申請経路（例: "電子申請のみ（Jグランツ）"）。 */
  application_route: string;
  /** 予算枠到達で早期終了・年度更新があり得る制度に true（SPEC §3.5）。 */
  needs_latest_check: boolean;
  /** 出典URL（一次情報。SPEC §4.5 出典明示）。 */
  source_url: string;
  /** 福山ローカル補助金で、対象となる所在地。未指定は全国（国の制度）。 */
  municipalities?: string[];
  /** 持続化補助金など、様式・審査観点を持つ制度の付加情報。 */
  program?: ProgramDetails;
}

/** 持続化補助金の様式・日程・審査観点（SPEC §3.1 / §3.3 / §3.4）。 */
export interface ProgramDetails {
  /** 公募回（例: "第20回"）。 */
  round: string;
  /** 公募要領公開日・申請受付・様式4発行締切などの日程（表示用文字列）。 */
  schedule: { label: string; value: string }[];
  /** この制度が様式2ドラフト生成の対象かどうか。 */
  supportsForm2Draft: boolean;
}

/** 診断結果のカード1件（SPEC §5 [4]）。 */
export interface DiagnosisCard {
  subsidyId: string;
  /** 主役（持続化）か併用候補か。 */
  role: "primary" | "secondary";
  /** マッチ理由（事業者の言葉を制度へ橋渡しした説明）。 */
  matchReason: string;
  /** 0–1 のマッチ度（並び順の根拠）。 */
  score: number;
}

/** 様式2の各セクション定義（SPEC §3.4）。 */
export interface Form2SectionDef {
  key: string;
  /** 公式名称（順序・名称を厳密一致させる）。 */
  title: string;
  /** 経営計画パート / 補助事業計画パート。 */
  part: "management_plan" | "subsidy_plan";
  required: boolean;
  /** 文字数上限（事業名は30字）。 */
  maxLength?: number;
  /** ヒアリング・生成のための補足説明。 */
  hint: string;
}

/** 様式2ドラフト本体（各セクションの本文）。 */
export type Form2Draft = Record<string, string>;

/** [5] AI対話ヒアリングの1ターン。 */
export interface ChatTurn {
  role: "assistant" | "user";
  content: string;
  /** assistant が選択肢付き質問を出す場合の候補。 */
  choices?: string[];
}

/** セルフレビュー結果（SPEC §4.3 ④ / §3.4 審査観点）。 */
export interface ReviewResult {
  /** 審査観点ごとの弱点指摘。 */
  weaknesses: {
    /** 対象の審査観点キー。 */
    criterionKey: string;
    /** どこが弱いかの指摘。 */
    issue: string;
  }[];
  /** 事業者本人の言葉を引き出すための追質問（選択肢＋一言で答えられる形）。 */
  followUpQuestions: {
    question: string;
    choices?: string[];
    /** この回答が補強する様式2セクションkey。 */
    targetSectionKey: string;
  }[];
}
