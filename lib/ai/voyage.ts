/**
 * Voyage AI 埋め込み呼び出し（SPEC §4.1）。サーバ側のみで使用しAPIキーを秘匿する。
 */

const VOYAGE_ENDPOINT = "https://api.voyageai.com/v1/embeddings";

/** 埋め込みモデル。env で上書き可能（既定は多言語/日本語対応の voyage-3-large）。 */
export const VOYAGE_MODEL = process.env.VOYAGE_MODEL ?? "voyage-3-large";

export type VoyageInputType = "query" | "document";

interface VoyageResponse {
  data: { embedding: number[]; index: number }[];
}

function getApiKey(): string {
  const key = process.env.VOYAGE_API_KEY;
  if (!key) {
    throw new Error(
      "VOYAGE_API_KEY が未設定です。.env.local に設定してください。",
    );
  }
  return key;
}

/** 複数テキストをまとめて埋め込む。順序は入力と一致して返る。 */
export async function embedTexts(
  texts: string[],
  inputType: VoyageInputType,
): Promise<number[][]> {
  if (texts.length === 0) return [];

  const res = await fetch(VOYAGE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      input: texts,
      model: VOYAGE_MODEL,
      input_type: inputType,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Voyage API エラー (${res.status}): ${detail}`);
  }

  const json = (await res.json()) as VoyageResponse;
  return json.data
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);
}

/** 単一クエリ（事業者の入力など）を埋め込む。 */
export async function embedQuery(text: string): Promise<number[]> {
  const [vec] = await embedTexts([text], "query");
  return vec;
}
