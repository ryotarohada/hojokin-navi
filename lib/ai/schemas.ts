import { z } from "zod";
import { FORM2_SECTIONS, REVIEW_CRITERIA } from "@/lib/domain/form2";

/** 診断結果（[4] 補助金カード）の構造化出力スキーマ。 */
export const DiagnosisSchema = z.object({
  cards: z
    .array(
      z.object({
        subsidyId: z.string().describe("候補補助金のID（提示された候補の中から選ぶ）"),
        role: z
          .enum(["primary", "secondary"])
          .describe("持続化補助金など主対象はprimary、併用候補はsecondary"),
        matchReason: z
          .string()
          .describe("事業者の言葉を制度へ橋渡しした、なぜ該当/併用候補かの平易な説明"),
        score: z.number().min(0).max(1).describe("0〜1のマッチ度"),
      }),
    )
    .describe("マッチ度の高い順に並べた補助金カード"),
});
export type DiagnosisOutput = z.infer<typeof DiagnosisSchema>;

/** 様式2ドラフト：FORM2_SECTIONS から動的に構成（順序・名称の厳密一致を保証）。 */
const form2Shape = Object.fromEntries(
  FORM2_SECTIONS.map((s) => [
    s.key,
    s.required
      ? z.string().describe(`${s.title}（必須）: ${s.hint}`)
      : z.string().describe(`${s.title}（任意・無ければ空文字）: ${s.hint}`),
  ]),
) as Record<string, z.ZodString>;

export const Form2DraftSchema = z.object(form2Shape);
export type Form2DraftOutput = z.infer<typeof Form2DraftSchema>;

/** セルフレビュー（[6] 弱点・追質問）の構造化出力スキーマ。 */
const criterionKeys = REVIEW_CRITERIA.map((c) => c.key) as [string, ...string[]];
const sectionKeys = FORM2_SECTIONS.map((s) => s.key) as [string, ...string[]];

export const ReviewSchema = z.object({
  weaknesses: z
    .array(
      z.object({
        criterionKey: z.enum(criterionKeys).describe("対象の審査観点キー"),
        issue: z.string().describe("どこが弱いか（具体例不足・根拠が曖昧など）の指摘"),
      }),
    )
    .describe("審査観点に照らした弱点指摘"),
  followUpQuestions: z
    .array(
      z.object({
        question: z.string().describe("事業者本人の言葉を引き出す追質問"),
        choices: z
          .array(z.string())
          .optional()
          .describe("選択肢で答えられる場合の候補（任意）"),
        targetSectionKey: z
          .enum(sectionKeys)
          .describe("この回答が補強する様式2セクションkey"),
      }),
    )
    .describe("選択肢＋一言で答えられる追質問"),
});
export type ReviewOutput = z.infer<typeof ReviewSchema>;
