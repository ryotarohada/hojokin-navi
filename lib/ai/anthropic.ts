/**
 * Claude（Anthropic）プロバイダ設定（SPEC §4.1）。
 * APIキー(ANTHROPIC_API_KEY)はサーバ側のRoute Handlerでのみ参照される。
 * モデルIDはenvで上書き可能（ハードコードしない方針）。
 */
import { createAnthropic } from "@ai-sdk/anthropic";

/**
 * baseURL を明示する。
 * 一部の実行環境では `ANTHROPIC_BASE_URL` がローカルプロキシ等に設定されており、
 * 既定の provider がそれを自動採用してしまう。公式APIを既定にし、
 * 意図的なゲートウェイ利用時のみ ANTHROPIC_BASE_URL_OVERRIDE で上書きできるようにする。
 */
const baseURL =
  process.env.ANTHROPIC_BASE_URL_OVERRIDE ?? "https://api.anthropic.com/v1";

const provider = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL,
});

/** 生成・対話・添削に使うモデル。既定は Claude Sonnet 4.6。 */
export const CHAT_MODEL_ID =
  process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

export const chatModel = provider(CHAT_MODEL_ID);
