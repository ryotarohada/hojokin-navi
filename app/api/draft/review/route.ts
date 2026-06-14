import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateObject } from "ai";
import { chatModel } from "@/lib/ai/anthropic";
import { ReviewSchema } from "@/lib/ai/schemas";
import { GUARDRAILS } from "@/lib/ai/prompts/guardrails";
import { searchByText, formatContext } from "@/lib/ai/rag";
import { FORM2_SECTIONS, REVIEW_CRITERIA } from "@/lib/domain/form2";
import { JIZOKUKA_ID } from "@/lib/data/subsidies";
import { guardApi } from "@/lib/api-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 入力上限（コスト/DoS対策）。draft は各項目5000字。
const BodySchema = z.object({
  subsidyId: z.string().max(100).default(JIZOKUKA_ID),
  draft: z.record(z.string().max(100), z.string().max(5000)),
  basicInfo: z
    .object({
      businessCategory: z.string().max(100).optional(),
      municipality: z.string().max(100).optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const blocked = guardApi(req);
  if (blocked) return blocked;

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "不正なリクエストです。" }, { status: 400 });
  }

  // 接地：審査観点チェックリストを参考に。
  let context = "";
  try {
    const hits = await searchByText("様式2 審査観点 弱点 セルフチェック", {
      topK: 2,
      filter: { docTypes: ["review_checklist", "koubo_point"] },
    });
    context = formatContext(hits);
  } catch {
    context = "(参考情報を取得できませんでした。)";
  }

  const draftText = FORM2_SECTIONS.map((s) => {
    const v = (body.draft[s.key] ?? "").trim();
    return `## ${s.title}\n${v || "(未記入)"}`;
  }).join("\n\n");

  const criteria = REVIEW_CRITERIA.map(
    (c) => `- ${c.key}: ${c.label} — ${c.description}`,
  ).join("\n");

  try {
    const { object } = await generateObject({
      model: chatModel,
      schema: ReviewSchema,
      system: GUARDRAILS,
      prompt: `次の様式2下書きを、審査観点に照らしてセルフレビューしてください。あなたの役割は「弱点を指摘し、事業者本人の言葉を引き出す追質問を出す」ことです（独自性の薄さを逆手に取る設計）。

# 審査観点（criterionKeyはこの中から）
${criteria}

# 参考情報
${context}

# 様式2下書き
${draftText}

# 指示
- 汎用的・抽象的で具体例が薄い箇所、根拠（顧客ニーズ・強み・効果）が曖昧な箇所、取組と効果のつながりが弱い箇所を中心に弱点を挙げる。
- 追質問は、事業者が選択肢＋一言で答えられる粒度にし、targetSectionKey で補強対象の様式2項目を示す。
- 入力に無い数値の追加を促すのではなく、事業者本人の具体的な経験・事実を引き出す質問にする。
- 弱点が無い項目は無理に指摘しない。`,
    });

    return NextResponse.json(object);
  } catch (err) {
    console.error("[/api/draft/review] error:", err);
    return NextResponse.json(
      { error: "レビューに失敗しました。時間をおいて再度お試しください。" },
      { status: 500 },
    );
  }
}
