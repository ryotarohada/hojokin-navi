# 補助金ナビ（hojokin-navi）

小規模事業者持続化補助金の **該当診断** と、**様式2（経営計画書兼補助事業計画書①）ドラフト生成** を、生成AIで安全に支援するWebアプリ（福山商工会議所デモ）。仕様は [`SPEC.md`](./SPEC.md)。

コンセプトは「単なる代筆ツール」ではなく、**最新の公募要領にRAG接地し、事実の創作を防ぎ、人間（経営指導員）レビューを前提に組み込んだ** AI活用の実証。

## 技術スタック

- **Next.js 16（App Router / TypeScript）** … Route HandlerでAPIキーをサーバ秘匿
- **Tailwind CSS v4 + shadcn/ui** … IT不慣れでも使えるUI
- **Vercel AI SDK（`ai` / `@ai-sdk/anthropic`）** … `streamObject`（様式2の逐次生成）／`generateObject`+Zod（診断・添削の構造化）
- **Voyage AI**（埋め込み）… 事前埋め込み＋**インメモリ・コサイン検索**でRAG接地（外部DBなし＝ZDR相当）
- **Zustand**（クライアント状態）／**Vitest**（ドメインロジックのテスト）

## セットアップ

```bash
# 1. 依存インストール
npm install

# 2. 環境変数（.env.local を作成）
cp .env.local.example .env.local
#   ANTHROPIC_API_KEY と VOYAGE_API_KEY を設定

# 3. RAGコーパスの埋め込みを生成（lib/data/embeddings.json を更新）
npm run build-embeddings

# 4. 開発サーバ
npm run dev   # http://localhost:3000
```

> `embeddings.json` は初期状態が空配列のプレースホルダです。`build-embeddings` を実行すると
> `lib/data/rag-corpus.json` から埋め込みを生成して上書きします（未実行でも画面は動作し、
> 生成・診断は接地データなしのフォールバックになります）。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバ |
| `npm run build` / `npm start` | 本番ビルド / 起動 |
| `npm run test` | Vitest（該当判定・様式2制約） |
| `npm run lint` | ESLint |
| `npm run build-embeddings` | RAGコーパスの埋め込み生成 |

## ディレクトリ構成

```
app/                     画面[1]〜[7] と API Route Handler
  diagnose/...           [2]基本情報＋該当判定 [3]やりたいこと [4]診断結果
  draft/...              [5]AIヒアリング [6]ドラフト出力＋レビュー
  next-steps/            [7]次のステップ
  api/diagnose|draft/*   診断 / 様式2生成 / セルフレビュー
lib/
  domain/                eligibility(§3.2) / form2(§3.4) / types  ＋ *.test.ts
  data/                  subsidies.json(§3.1,§3.5) / rag-corpus.json / embeddings.json
  ai/                    anthropic / voyage / rag(インメモリ検索) / prompts(ガードレール) / schemas
  store.ts               Zustand（エフェメラル状態。外部保存しない）
components/              DisclaimerBanner / StepShell / SubsidyCard / ui(shadcn)
scripts/build-embeddings.ts
```

## ガードレール（SPEC §4.5）

- **接地必須**：制度の事実はモデル内部知識ではなくRAGの参考情報のみを根拠にする
- **事実の創作禁止**：数値・固有事実は事業者入力のみ。空欄は埋めず追質問へ
- **出典明示**：制度情報に `source_url` と「要最新確認」を併記
- **人間レビュー前提**：全画面の免責バナー＋出力は「たたき台」明示
- **独自性の担保**：事業者固有の強み・具体例を中心に生成
- **プライバシー**：サーバはステートレス、外部保存しない

## メモ

- 金額・日程・要件は `lib/data/subsidies.json` と RAGコーパスに外出し（コードにハードコードしない）。
- 本ツールが支援するのは **様式2の作成**。**様式4は商工会議所が発行**（区別はSPEC §3.3）。
