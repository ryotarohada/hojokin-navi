/**
 * インメモリRAG検索（SPEC §4.2 / §6.2）。
 * ビルド時に Voyage で埋め込んだ embeddings.json をメモリ展開し、
 * コサイン類似＋メタデータフィルタで上位を返す。外部DBは使わない（ZDR相当）。
 */
import type { VoyageInputType } from "./voyage";
import { embedTexts } from "./voyage";

export type RagDocType =
  | "koubo_point"
  | "form2_example"
  | "subsidy_info"
  | "review_checklist";

/** RAGコーパスの1ドキュメント（埋め込み前）。 */
export interface RagDoc {
  id: string;
  doc_type: RagDocType;
  title: string;
  text: string;
  source_url: string;
  subsidyId?: string;
  /** 様式2記載例の業種（form2_example のみ）。 */
  industry?: string;
}

/** 埋め込み済みドキュメント（embeddings.json の1件）。 */
export interface EmbeddedDoc extends RagDoc {
  embedding: number[];
}

export interface RagSearchHit {
  doc: EmbeddedDoc;
  score: number;
}

export interface RagFilter {
  docTypes?: RagDocType[];
  subsidyId?: string;
  industry?: string;
}

let cache: EmbeddedDoc[] | null = null;

/** embeddings.json を読み込んでメモリ展開（初回のみ）。 */
async function loadEmbeddings(): Promise<EmbeddedDoc[]> {
  if (cache) return cache;
  // 動的importで未生成時のビルド失敗を避ける。
  const mod = await import("@/lib/data/embeddings.json");
  cache = (mod.default ?? mod) as unknown as EmbeddedDoc[];
  return cache;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function matchesFilter(doc: EmbeddedDoc, filter?: RagFilter): boolean {
  if (!filter) return true;
  if (filter.docTypes && !filter.docTypes.includes(doc.doc_type)) return false;
  if (filter.subsidyId && doc.subsidyId !== filter.subsidyId) return false;
  // industry はフィルタというより優先付けに使うため、ここでは絞り込まない。
  return true;
}

/** 事前計算済みクエリベクトルで検索。 */
export async function searchByVector(
  queryVec: number[],
  opts: { topK?: number; filter?: RagFilter } = {},
): Promise<RagSearchHit[]> {
  const { topK = 5, filter } = opts;
  const docs = await loadEmbeddings();
  const hits = docs
    .filter((d) => matchesFilter(d, filter))
    .map((doc) => {
      let score = cosineSimilarity(queryVec, doc.embedding);
      // 選択業種の記載例を優先（メタデータによる優先付け、SPEC §6.2）。
      if (filter?.industry && doc.industry === filter.industry) {
        score += 0.05;
      }
      return { doc, score };
    })
    .sort((a, b) => b.score - a.score);
  return hits.slice(0, topK);
}

/** テキストクエリで検索（Voyageで埋め込み→検索）。 */
export async function searchByText(
  query: string,
  opts: { topK?: number; filter?: RagFilter; inputType?: VoyageInputType } = {},
): Promise<RagSearchHit[]> {
  const [vec] = await embedTexts([query], opts.inputType ?? "query");
  return searchByVector(vec, opts);
}

/** 検索ヒットを Claude へ渡すコンテキスト文字列に整形（出典付き）。 */
export function formatContext(hits: RagSearchHit[]): string {
  return hits
    .map(
      (h, i) =>
        `# 参考${i + 1}: ${h.doc.title}\n（出典: ${h.doc.source_url}）\n${h.doc.text}`,
    )
    .join("\n\n");
}
