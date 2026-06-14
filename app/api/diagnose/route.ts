import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateObject } from "ai";
import { chatModel } from "@/lib/ai/anthropic";
import { DiagnosisSchema } from "@/lib/ai/schemas";
import { GUARDRAILS } from "@/lib/ai/prompts/guardrails";
import { searchByText } from "@/lib/ai/rag";
import { SUBSIDIES, JIZOKUKA_ID, getSubsidy } from "@/lib/data/subsidies";
import { guardApi } from "@/lib/api-guard";
import type { Subsidy } from "@/lib/domain/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 入力上限（コスト/DoS対策）。
const BodySchema = z.object({
  tags: z.array(z.string().max(100)).max(30).default([]),
  freeText: z.string().max(2000).default(""),
  basicInfo: z
    .object({
      businessCategory: z.string().max(100).optional(),
      municipality: z.string().max(100).optional(),
    })
    .partial()
    .optional(),
});

/** 候補補助金を組み立てる：持続化（主役）＋意味検索/所在地/タグでローカルを併用候補に。 */
async function buildCandidates(
  query: string,
  municipality?: string,
): Promise<Subsidy[]> {
  const candidates = new Map<string, Subsidy>();

  // 持続化は常に主役候補として含める。
  const jizokuka = getSubsidy(JIZOKUKA_ID);
  if (jizokuka) candidates.set(jizokuka.id, jizokuka);

  // 意味検索（制度情報）で関連制度を拾う。
  if (query.trim()) {
    try {
      const hits = await searchByText(query, {
        topK: 6,
        filter: { docTypes: ["subsidy_info"] },
      });
      for (const h of hits) {
        const s = h.doc.subsidyId ? getSubsidy(h.doc.subsidyId) : undefined;
        if (s) candidates.set(s.id, s);
      }
    } catch {
      // 埋め込み未生成やAPI未設定時はタグ/所在地フォールバックに任せる。
    }
  }

  // 所在地に合致するローカル補助金を併用候補として加える。
  if (municipality) {
    for (const s of SUBSIDIES) {
      if (s.municipalities?.some((m) => municipality.includes("福山") ? m.includes("福山") : municipality.includes(m))) {
        candidates.set(s.id, s);
      }
    }
  }

  return [...candidates.values()];
}

export async function POST(req: NextRequest) {
  const blocked = guardApi(req);
  if (blocked) return blocked;

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "不正なリクエストです。" }, { status: 400 });
  }

  const query = [body.freeText, ...body.tags].filter(Boolean).join(" / ");
  const candidates = await buildCandidates(query, body.basicInfo?.municipality);

  try {
    const { object } = await generateObject({
      model: chatModel,
      schema: DiagnosisSchema,
      system: GUARDRAILS,
      prompt: `事業者の相談内容から、該当・併用候補の補助金を診断してください。

# 事業者の入力
- 補助金の使い道・困りごと: ${body.freeText || "(自由記述なし)"}
- 選択タグ: ${body.tags.join("、") || "(なし)"}
- 所在地: ${body.basicInfo?.municipality || "(未入力)"}
- 業種カテゴリ: ${body.basicInfo?.businessCategory || "(未入力)"}

# 候補補助金（この中からのみ選ぶこと。subsidyIdは厳密一致）
${JSON.stringify(candidates, null, 2)}

# 指示
- 「小規模事業者持続化補助金」(${JIZOKUKA_ID}) は販路開拓・生産性向上の取組に広く当てはまる主対象なので、関連すれば role=primary で先頭に。
- 福山市・広島県のローカル補助金で取組に合うものは role=secondary（併用候補）として併記。
- matchReason は事業者の言葉（例: 集客、新規客）を制度の対象（例: 販路開拓）へ橋渡しする平易な説明にする。
- 候補に無い補助金を作り出さない。確証のない金額・要件を書かない。`,
    });

    // カードに制度マスタ本体を添えて返す（クライアントでの表示を簡潔に）。
    // 同一補助金の重複はスコアの高い方（同点なら primary）を残して排除する。
    const byId = new Map<string, (typeof object.cards)[number] & { subsidy: Subsidy }>();
    for (const c of object.cards) {
      const subsidy = getSubsidy(c.subsidyId);
      if (!subsidy) continue;
      const prev = byId.get(c.subsidyId);
      const better =
        !prev ||
        c.score > prev.score ||
        (c.score === prev.score && c.role === "primary");
      if (better) byId.set(c.subsidyId, { ...c, subsidy });
    }
    const cards = [...byId.values()].sort((a, b) => b.score - a.score);

    return NextResponse.json({ cards });
  } catch (err) {
    // 内部エラー詳細はサーバログのみ。クライアントには汎用メッセージを返す。
    console.error("[/api/diagnose] error:", err);
    return NextResponse.json(
      { error: "診断に失敗しました。時間をおいて再度お試しください。" },
      { status: 500 },
    );
  }
}
