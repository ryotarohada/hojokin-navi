import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { streamObject } from "ai";
import { chatModel } from "@/lib/ai/anthropic";
import { Form2DraftSchema } from "@/lib/ai/schemas";
import { GUARDRAILS } from "@/lib/ai/prompts/guardrails";
import { searchByText, formatContext, type RagSearchHit } from "@/lib/ai/rag";
import { FORM2_SECTIONS } from "@/lib/domain/form2";
import { getSubsidy, JIZOKUKA_ID } from "@/lib/data/subsidies";
import { guardApi } from "@/lib/api-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 入力上限（コスト/DoS対策）。
const BodySchema = z.object({
  subsidyId: z.string().max(100).default(JIZOKUKA_ID),
  basicInfo: z
    .object({
      businessCategory: z.string().max(100).optional(),
      employeeCount: z.number().int().min(0).max(100000).optional(),
      municipality: z.string().max(100).optional(),
      orgType: z.string().max(50).optional(),
    })
    .optional(),
  /** 業種（記載例の優先付けに使用）。 */
  industry: z.string().max(100).optional(),
  /** ヒアリング/追質問のQ&A。事業者の言葉そのもの。 */
  answers: z
    .array(
      z.object({
        topic: z.string().max(200),
        content: z.string().max(4000),
      }),
    )
    .max(40)
    .default([]),
});

export async function POST(req: NextRequest) {
  const blocked = guardApi(req);
  if (blocked) return blocked;

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json(
      { error: "不正なリクエストです。" },
      { status: 400 },
    );
  }
  const subsidy = getSubsidy(body.subsidyId);

  const userInput = body.answers
    .map((a) => `- ${a.topic}: ${a.content}`)
    .join("\n");

  // 接地（RAG）：公募要領の要点 ＋ 同業種の記載例を取得。
  let context = "";
  try {
    const query = `${subsidy?.name ?? ""} 様式2 ${userInput}`;
    const [points, examples] = await Promise.all([
      searchByText(query, {
        topK: 3,
        filter: { docTypes: ["koubo_point", "subsidy_info"], subsidyId: body.subsidyId },
      }),
      searchByText(query, {
        topK: 2,
        filter: { docTypes: ["form2_example"], industry: body.industry },
      }),
    ]);
    const hits: RagSearchHit[] = [...points, ...examples];
    context = formatContext(hits);
  } catch {
    context = "(参考情報を取得できませんでした。制度の事実は断定せず、事業者入力を中心に下書きしてください。)";
  }

  const sectionGuide = FORM2_SECTIONS.map(
    (s) =>
      `- ${s.key}（${s.title}）${s.required ? "[必須]" : "[任意]"}${
        s.maxLength ? `[${s.maxLength}文字以内]` : ""
      }: ${s.hint}`,
  ).join("\n");

  const result = streamObject({
    model: chatModel,
    schema: Form2DraftSchema,
    system: GUARDRAILS,
    prompt: `次の事業者について、様式2（経営計画書兼補助事業計画書①）の下書きを各項目ごとに作成してください。

# 参考情報（接地データ。制度の事実はここだけを根拠にする）
${context}

# 事業者の入力（事実・数値はこれだけを使う。創作禁止）
業種カテゴリ: ${body.basicInfo?.businessCategory ?? "(未入力)"} / 所在地: ${body.basicInfo?.municipality ?? "(未入力)"}
${userInput || "(入力がまだ少ないため、分かる範囲で。不足は無理に埋めない)"}

# 各項目の書き方
${sectionGuide}

# 重要
- 事業者の入力に無い数値（売上・客数など）を作らない。根拠が無い項目は控えめに、事業者の言葉を活かして書く。
- 「project_name」は30文字以内・必須。取組の核を端的に。
- 任意項目（efficiency）に該当する取組が無ければ空文字にする。
- 汎用的な美文を避け、この事業者固有の強み・具体例を中心に据える。`,
  });

  return result.toTextStreamResponse();
}
