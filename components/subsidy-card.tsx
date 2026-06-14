import { ExternalLink, Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DiagnosisCardWithSubsidy } from "@/lib/store";

export function SubsidyCard({
  card,
  onSelect,
  selectable,
}: {
  card: DiagnosisCardWithSubsidy;
  onSelect?: (subsidyId: string) => void;
  selectable?: boolean;
}) {
  const s = card.subsidy;
  return (
    <Card className={card.role === "primary" ? "border-primary/50" : undefined}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={card.role === "primary" ? "default" : "secondary"}>
            {card.role === "primary" ? "主対象" : "併用候補"}
          </Badge>
          <Badge variant="outline">{s.authority}</Badge>
          {s.needs_latest_check && (
            <Badge variant="outline" className="border-amber-400 text-amber-700">
              要最新確認
            </Badge>
          )}
        </div>
        <CardTitle className="mt-1 text-base">{s.name}</CardTitle>
        <CardDescription>{s.summary}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1.5">
          <dt className="text-muted-foreground">補助上限</dt>
          <dd>{s.subsidy_cap}</dd>
          <dt className="text-muted-foreground">補助率</dt>
          <dd>{s.subsidy_rate}</dd>
          <dt className="text-muted-foreground">主な対象</dt>
          <dd>{s.eligibility_note}</dd>
          <dt className="text-muted-foreground">申請方法</dt>
          <dd>{s.application_route}</dd>
          <dt className="text-muted-foreground">問い合わせ</dt>
          <dd>{s.contact}</dd>
        </dl>

        <div className="rounded-md border border-purple-200 bg-purple-50 p-3 text-sm text-purple-950">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-purple-700">
            <Sparkles className="h-4 w-4" />
            マッチ理由
          </div>
          {card.matchReason}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href={s.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
          >
            出典を確認 <ExternalLink className="h-3 w-3" />
          </a>
          {selectable && onSelect && (
            <Button size="sm" onClick={() => onSelect(s.id)}>
              この補助金で下書きを作る
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
