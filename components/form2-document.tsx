import { FORM2_SECTIONS } from "@/lib/domain/form2";
import { cn } from "@/lib/utils";
import type { Form2Draft } from "@/lib/domain/types";

/**
 * 様式2下書きの清書ビュー（読み取り専用）。
 * 画面表示・印刷（PDF保存）の両方で使う成果物の見た目。
 */
export function Form2Document({
  draft,
  subsidyName,
  className,
}: {
  draft: Form2Draft;
  subsidyName?: string;
  className?: string;
}) {
  return (
    <div className={cn("print-container", className)}>
      <h1 className="text-lg font-bold">
        様式2 経営計画書兼補助事業計画書①（下書き）
      </h1>
      {subsidyName && (
        <p className="mt-0.5 text-xs text-muted-foreground">対象制度：{subsidyName}</p>
      )}
      <p className="mt-1 mb-4 text-xs text-muted-foreground">
        ※ 本書はAIによる下書き（たたき台）です。最終確認は経営指導員が行います。金額・日程・要件は最新の公募要領でご確認ください。
      </p>

      {(["management_plan", "subsidy_plan"] as const).map((part) => (
        <section key={part} className="mb-2">
          <h2 className="mt-3 border-b pb-1 text-sm font-bold">
            {part === "management_plan" ? "経営計画" : "補助事業計画"}
          </h2>
          {FORM2_SECTIONS.filter((s) => s.part === part).map((s) => (
            <div key={s.key} className="mt-3 break-inside-avoid">
              <h3 className="text-sm font-semibold">
                {s.title}
                {!s.required && (
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    （任意）
                  </span>
                )}
              </h3>
              <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed">
                {(draft[s.key] ?? "").trim() || "（未記入）"}
              </p>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
