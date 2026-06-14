"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  StepShell,
  StepFooterNav,
  BackLink,
  LatestCheckNote,
} from "@/components/step-shell";
import { SubsidyCard } from "@/components/subsidy-card";
import { getDraftableSubsidies } from "@/lib/data/subsidies";
import { useAppStore } from "@/lib/store";

export default function ResultPage() {
  const router = useRouter();
  const { cards, selectSubsidy } = useAppStore();

  // 直接アクセスでカードが無い場合は診断へ戻す。
  useEffect(() => {
    if (cards.length === 0) router.replace("/diagnose/needs");
  }, [cards.length, router]);

  const draftableIds = new Set(getDraftableSubsidies().map((s) => s.id));

  function handleSelect(subsidyId: string) {
    selectSubsidy(subsidyId);
    router.push("/draft/chat");
  }

  const primary = cards.filter((c) => c.role === "primary");
  const secondary = cards.filter((c) => c.role !== "primary");

  return (
    <StepShell
      current={4}
      title="あなたにマッチする補助金"
      description="持続化補助金を主役に、福山市・広島県の制度を併用候補として並べています。各カードに出典を併記しています。"
    >
      <div className="space-y-6">
        {primary.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              主対象
            </h2>
            {primary.map((card) => (
              <SubsidyCard
                key={card.subsidyId}
                card={card}
                selectable={draftableIds.has(card.subsidyId)}
                onSelect={handleSelect}
              />
            ))}
          </section>
        )}

        {secondary.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              併用候補（国の制度と組み合わせられる可能性があります）
            </h2>
            {secondary.map((card) => (
              <SubsidyCard
                key={card.subsidyId}
                card={card}
                selectable={draftableIds.has(card.subsidyId)}
                onSelect={handleSelect}
              />
            ))}
          </section>
        )}

        {/* <LatestCheckNote /> */}
      </div>

      <StepFooterNav>
        <BackLink href="/diagnose/needs" label="補助金の使い道を修正する" />
        <span />
      </StepFooterNav>
    </StepShell>
  );
}
