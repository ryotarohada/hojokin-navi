import { NextRequest, NextResponse } from "next/server";
import { constantTimeEqual } from "@/lib/security";

/**
 * 全ルートに Basic 認証を掛ける（デモ用）。
 * 既定の資格情報は demo / waves。env（BASIC_AUTH_USER / BASIC_AUTH_PASSWORD）で上書き可能。
 */
const USER = process.env.BASIC_AUTH_USER ?? "demo";
const PASS = process.env.BASIC_AUTH_PASSWORD ?? "waves";

export function middleware(req: NextRequest) {
  const auth = req.headers.get("authorization");

  if (auth) {
    const [scheme, encoded] = auth.split(" ");
    if (scheme === "Basic" && encoded) {
      // "user:pass" を base64 デコード（pass に ':' を含む場合も考慮）。
      const decoded = atob(encoded);
      const sep = decoded.indexOf(":");
      const user = decoded.slice(0, sep);
      const pass = decoded.slice(sep + 1);
      // 定数時間比較でタイミング攻撃を緩和。両比較を先に評価してから判定する。
      const okUser = constantTimeEqual(user, USER);
      const okPass = constantTimeEqual(pass, PASS);
      if (okUser && okPass) {
        return NextResponse.next();
      }
    }
  }

  return new NextResponse("認証が必要です。", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="WAVES Demo", charset="UTF-8"',
    },
  });
}

export const config = {
  // ページ・APIを保護。Next内部（_next：静的アセット・HMR・データ）と favicon は除外。
  // ※ _next を丸ごと除外しないと、開発時のHMR等が401で止まりブラウザが固まる。
  matcher: ["/((?!_next|favicon.ico).*)"],
};
