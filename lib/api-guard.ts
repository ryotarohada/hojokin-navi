import { NextResponse } from "next/server";
import { getClientIp, isSameOrigin, rateLimit } from "./security";

/**
 * API Route 共通のガード。
 * - CSRF対策：同一オリジン以外からの POST を拒否。
 * - DoS/コスト対策：IP単位の簡易レート制限。
 * 問題があれば短絡用の NextResponse を返し、無ければ null を返す。
 */
export function guardApi(
  req: Request,
  opts?: { limit?: number; windowMs?: number },
): NextResponse | null {
  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: "不正なリクエスト元です。" },
      { status: 403 },
    );
  }

  const ip = getClientIp(req.headers);
  const { allowed, retryAfterSec } = rateLimit(`api:${ip}`, {
    limit: opts?.limit ?? 20,
    windowMs: opts?.windowMs ?? 60_000,
    now: Date.now(),
  });
  if (!allowed) {
    return NextResponse.json(
      { error: "リクエストが多すぎます。しばらくしてからお試しください。" },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
    );
  }

  return null;
}
