"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  StepShell,
  StepFooterNav,
  BackLink,
  LatestCheckNote,
} from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import { apiUrl } from "@/lib/utils";

const TAG_OPTIONS = [
  "新規客を増やしたい",
  "販路を広げたい",
  "集客・宣伝を強化したい",
  "ウェブ・ネット販売を始めたい",
  "新商品・新メニューを作りたい",
  "店舗を改装したい",
  "業務を効率化したい",
  "省エネ・設備を導入したい",
  "創業・開業したばかり",
  "賃上げ・職場環境を整えたい",
];

export default function NeedsPage() {
  const router = useRouter();
  const { basicInfo, setNeeds, setCards } = useAppStore();
  const [tags, setTags] = useState<string[]>([]);
  const [freeText, setFreeText] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleDiagnose() {
    if (tags.length === 0 && !freeText.trim()) {
      toast.error("タグを選ぶか、補助金の使い道を入力してください。");
      return;
    }
    setNeeds(tags, freeText);
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/diagnose"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tags,
          freeText,
          basicInfo: {
            businessCategory: basicInfo?.businessCategory,
            municipality: basicInfo?.municipality,
          },
        }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: "" }));
        throw new Error(error || `エラー (${res.status})`);
      }
      const data = await res.json();
      setCards(data.cards ?? []);
      router.push("/diagnose/result");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "診断に失敗しました。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <StepShell
      current={3}
      title="補助金の使い道を教えてください"
      description="制度名を知らない相談内容からでも、該当・併用候補の制度を紹介します。"
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <Label>当てはまるものを選ぶ（複数可）</Label>
          <div className="flex flex-wrap gap-2">
            {TAG_OPTIONS.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button key={tag} type="button" onClick={() => toggleTag(tag)}>
                  <Badge
                    variant={active ? "default" : "outline"}
                    className="cursor-pointer px-3 py-1.5 text-sm"
                  >
                    {tag}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="free">自由に書いてもOK（任意）</Label>
          <Textarea
            id="free"
            rows={4}
            placeholder="例：福山市内でカフェをやっています。最近お客さんが減ってきたので、新しいお客さんを増やしたいです。"
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
          />
        </div>

        {/* <LatestCheckNote /> */}
      </div>

      <StepFooterNav>
        <BackLink href="/diagnose/basic" label="基本情報に戻る" />
        <Button onClick={handleDiagnose} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" /> 診断中…
            </>
          ) : (
            "AIで補助金を診断する"
          )}
        </Button>
      </StepFooterNav>
    </StepShell>
  );
}
