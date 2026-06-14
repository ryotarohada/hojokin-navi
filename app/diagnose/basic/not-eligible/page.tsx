"use client";

import { Info } from "lucide-react";
import { StepShell, BackLink, StepFooterNav } from "@/components/step-shell";
import { useAppStore } from "@/lib/store";

export default function NotEligiblePage() {
  const eligibility = useAppStore((s) => s.eligibility);

  return (
    <StepShell
      current={2}
      title="小規模事業者の要件に該当しない可能性があります"
      description="従業員数の要件を超えているため、持続化補助金の対象外と判定されました。"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{eligibility?.reason ?? "従業員数が上限を超えています。"}</p>
        </div>

        <div className="rounded-lg border bg-muted/40 p-4 text-sm">
          <p className="font-medium">商工会議所の窓口にご相談ください</p>
          <p className="mt-1 text-muted-foreground">
            判定は入力内容に基づく目安です。業種区分（事業の実態）や従業員の数え方によって結果が変わることがあります。
            また、持続化補助金以外にも活用できる制度がある場合があります。
            まずは<strong>福山商工会議所の窓口</strong>へご相談ください。
          </p>
        </div>
      </div>

      <StepFooterNav>
        <BackLink href="/diagnose/basic" label="基本情報を修正する" />
        <span />
      </StepFooterNav>
    </StepShell>
  );
}
