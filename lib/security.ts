/**
 * セキュリティ共通ユーティリティ（エッジ／Node 双方で動作する純JSのみ）。
 */

/** 文字列の定数時間比較（Basic認証のタイミング攻撃対策）。 */
export function constantTimeEqual(a: string, b: string): boolean {
  // 長さの差自体はタイミングに影響し得るが、ここでは内容の早期returnを避ける。
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** リクエストヘッダからクライアントIPを推定する。 */
export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * 同一オリジンからのリクエストかを判定（CSRF対策）。
 * Origin が存在すれば Host と一致するか、無ければ Referer / sec-fetch-site で判定。
 */
export function isSameOrigin(req: Request): boolean {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  // Origin が無いリクエストは Sec-Fetch-Site（same-origin/same-site/none）で補完判定。
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || site === "same-site";
  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  // 判定材料が無い場合は安全側で拒否（通常のブラウザfetchはOriginを付与する）。
  return false;
}

/** 固定ウィンドウ方式の簡易レート制限（インメモリ・単一インスタンス前提のデモ用）。 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(
  key: string,
  opts: { limit: number; windowMs: number; now: number },
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const { limit, windowMs, now } = opts;
  const entry = buckets.get(key);
  if (!entry || now >= entry.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSec: 0 };
  }
  if (entry.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil((entry.reset - now) / 1000),
    };
  }
  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, retryAfterSec: 0 };
}
