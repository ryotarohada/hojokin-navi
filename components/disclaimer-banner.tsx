import { AlertTriangle } from "lucide-react";

/**
 * 全画面で常時表示する免責バナー（SPEC §7 / §4.5 人間レビュー前提）。
 * - 本ツールはデモであり、実際の補助金申請はできない旨を明示。
 * - 「最新の金額・日程・要件は公募要領／自治体の一次情報で確認」を常時掲示。
 * - 本ツールの出力は「下書き（たたき台）」であり、最終確認は経営指導員が行う旨を明示。
 * print 時は非表示（出力帳票には別途注記を入れる）。
 */
export function DisclaimerBanner() {
  return (
    <div className="print:hidden border-b border-amber-300 bg-amber-50 text-amber-900">
      <div className="mx-auto flex max-w-4xl items-start gap-2 px-4 py-2 text-xs sm:text-sm justify-center">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          <strong>
            本ツールはAI活用のデモンストレーションです。実際の補助金申請はできません。
          </strong>
        </p>
      </div>
    </div>
  );
}
