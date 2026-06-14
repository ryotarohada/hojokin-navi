"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Building2, KeyRound, Globe, CheckCircle2 } from "lucide-react";
import { StepShell, BackLink, StepFooterNav } from "@/components/step-shell";
import { buttonVariants } from "@/components/ui/button";
import { Form2Document } from "@/components/form2-document";
import { DraftExportActions } from "@/components/draft-export-actions";
import { getSubsidy } from "@/lib/data/subsidies";
import { useAppStore } from "@/lib/store";

export default function NextStepsPage() {
  const router = useRouter();
  const { draft, selectedSubsidyId } = useAppStore();
  const subsidy = selectedSubsidyId ? getSubsidy(selectedSubsidyId) : undefined;
  const hasDraft = Object.values(draft).some(
    (v) => (v ?? "").trim().length > 0
  );

  // 下書き未作成で直接来た場合は出力画面へ戻す。
  useEffect(() => {
    if (!hasDraft) router.replace("/draft/output");
  }, [hasDraft, router]);

  const steps = [
    {
      icon: Building2,
      title: "1. 商工会議所で様式4（事業支援計画書）の発行を受ける",
      body: "このPDFを持参し、福山商工会議所の窓口へ。経営指導員が内容を確認・助言し、様式4（事業支援計画書）を発行します。発行受付には締切があります（申請締切の約1週間前）。",
    },
    // {
    //   icon: KeyRound,
    //   title: "2. GビズIDプライムを準備する",
    //   body: "電子申請にはGビズIDプライムが必要です。取得に時間がかかる場合があるため、早めに準備しましょう。",
    // },
    // {
    //   icon: Globe,
    //   title: "3. Jグランツで電子申請する",
    //   body: "申請は電子申請（Jグランツ）のみで、郵送はできません。受付期間内に申請します。",
    // },
  ];

  return (
    <StepShell
      current={7}
      title="下書き完成 — PDFで保存/印刷"
      description="こちらの内容を商工会議所までお持ちください。"
    >
      {/* 成果物（PDF保存対象） */}
      <section className="space-y-3">
        <div className="print:hidden flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />{" "}
          様式2（経営計画書）の下書きが完成しました
        </div>

        <div className="print:hidden">
          <DraftExportActions draft={draft} />
        </div>

        {/* 画面でも印刷でも見える清書ビュー */}
        <div className="rounded-lg border bg-card p-5 print:border-0 print:p-0">
          <Form2Document draft={draft} subsidyName={subsidy?.name} />
        </div>
      </section>

      {/* 実際の申請手続き（印刷には含めない） */}
      <section className="print:hidden mt-8 space-y-3">
        <h2 className="text-sm font-bold text-muted-foreground">
          このあとの手続き（実際の申請に必要です）
        </h2>
        {steps.map((s) => (
          <div
            key={s.title}
            className="flex items-start gap-3 rounded-lg border p-4"
          >
            <s.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h3 className="text-sm font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </div>
          </div>
        ))}

        {/* <div className="mt-2 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
          ※
          金額・補助率・日程・要件・申請方法は予算枠や年度更新で変わります。必ず最新の公募要領／自治体の一次情報でご確認ください。
        </div> */}
      </section>

      <StepFooterNav>
        <BackLink href="/draft/output" label="下書きを修正する" />
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          最初からやり直す
        </Link>
      </StepFooterNav>
    </StepShell>
  );
}
