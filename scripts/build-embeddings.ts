/**
 * RAGコーパス(rag-corpus.json) を Voyage で埋め込み、embeddings.json を生成する。
 * 実行: `npm run build-embeddings`（要 VOYAGE_API_KEY）。
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { EmbeddedDoc, RagDoc } from "../lib/ai/rag";
import { embedTexts } from "../lib/ai/voyage";

const ROOT = resolve(__dirname, "..");
const CORPUS_PATH = resolve(ROOT, "lib/data/rag-corpus.json");
const OUT_PATH = resolve(ROOT, "lib/data/embeddings.json");

async function loadEnvLocal() {
  // .env.local を簡易読み込み（依存を増やさない）。
  try {
    const env = readFileSync(resolve(ROOT, ".env.local"), "utf8");
    for (const line of env.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // .env.local が無くても環境変数があれば動く。
  }
}

async function main() {
  await loadEnvLocal();
  const corpus = JSON.parse(readFileSync(CORPUS_PATH, "utf8")) as RagDoc[];
  console.log(`コーパス ${corpus.length} 件を埋め込みます（モデル: ${process.env.VOYAGE_MODEL ?? "voyage-3-large"}）...`);

  // 埋め込みはタイトル＋本文を結合（検索ヒット率向上）。document タイプで埋め込む。
  const inputs = corpus.map((d) => `${d.title}\n${d.text}`);
  const vectors = await embedTexts(inputs, "document");

  const embedded: EmbeddedDoc[] = corpus.map((d, i) => ({
    ...d,
    embedding: vectors[i],
  }));

  writeFileSync(OUT_PATH, JSON.stringify(embedded), "utf8");
  console.log(
    `✓ ${embedded.length} 件を ${OUT_PATH} に出力しました（次元数: ${vectors[0]?.length ?? 0}）。`,
  );
}

main().catch((err) => {
  console.error("埋め込み生成に失敗しました:", err.message ?? err);
  process.exit(1);
});
