"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bot, ArrowRight } from "lucide-react";
import {
  StepShell,
  StepFooterNav,
  BackLink,
} from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getSubsidy } from "@/lib/data/subsidies";
import { useAppStore } from "@/lib/store";

/** 様式2の各項目に対応する誘導質問（白紙入力を避ける。SPEC §5 [5]）。 */
const HEARING_QUESTIONS: {
  topic: string;
  question: string;
  placeholder: string;
  choices?: string[];
}[] = [
  {
    topic: "企業概要（どんな事業か）",
    question: "まず、どんな事業をされているか教えてください。",
    placeholder: "例：福山市でカフェを営んでいます。自家焙煎の珈琲が看板です。",
  },
  {
    topic: "顧客ニーズと市場の動向",
    question: "お客さんは主にどんな方で、最近どんな変化を感じますか？",
    placeholder: "例：常連さんが中心。最近は近くにチェーン店ができて競合が増えました。",
    choices: ["常連客が中心", "観光・来街者が中心", "近隣に競合が増えた", "客数が減ってきた"],
  },
  {
    topic: "自社・商品サービスの強み",
    question: "他のお店・会社に負けない「強み」は何ですか？できれば具体例も。",
    placeholder: "例：店主が自分で焙煎していて、豆の種類が選べる。地元食材のメニューがある。",
  },
  {
    topic: "経営方針・目標と今後のプラン",
    question: "これからどうしていきたいですか？目標があれば教えてください。",
    placeholder: "例：新しいお客さんを増やして、平日昼の売上を安定させたい。",
    choices: ["新規客を増やしたい", "売上を安定させたい", "客単価を上げたい", "リピーターを増やしたい"],
  },
  {
    topic: "補助事業でやりたい取組（販路開拓など）",
    question: "補助金を使って、具体的にどんな取組をしたいですか？",
    placeholder: "例：SNS広告と店頭POPで新規のお客さんに来てもらう仕掛けを作りたい。",
    choices: ["SNS・ネット広告", "ウェブサイト・EC", "チラシ・看板", "店舗改装", "新商品・新メニュー", "展示会出展"],
  },
  {
    topic: "期待する効果",
    question: "その取組でどんな効果を期待していますか？",
    placeholder: "例：新規のお客さんが増えて、平日昼の来店が増える。",
  },
];

export default function ChatPage() {
  const router = useRouter();
  const { selectedSubsidyId, answers, addAnswer } = useAppStore();
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");

  useEffect(() => {
    if (!selectedSubsidyId) router.replace("/diagnose/result");
  }, [selectedSubsidyId, router]);

  const subsidy = selectedSubsidyId ? getSubsidy(selectedSubsidyId) : undefined;
  const total = HEARING_QUESTIONS.length;
  const current = HEARING_QUESTIONS[index];
  const progress = Math.round((index / total) * 100);

  function appendChoice(choice: string) {
    setInput((prev) => (prev ? `${prev}、${choice}` : choice));
  }

  function handleNext() {
    if (!input.trim()) return;
    addAnswer({ topic: current.topic, content: input.trim() });
    setInput("");
    if (index + 1 < total) {
      setIndex(index + 1);
    } else {
      router.push("/draft/output");
    }
  }

  return (
    <StepShell
      current={5}
      title="AIヒアリング"
      description={`${subsidy?.name ?? "持続化補助金"}の様式2（経営計画書）の各項目に沿って、AIが選択肢中心で質問します。回答が事実・独自性の根拠になります。`}
    >
      <div className="space-y-5">
        <Progress value={progress} className="h-2" />
        <p className="text-xs text-muted-foreground">
          質問 {index + 1} / {total}
        </p>

        {/* これまでの回答 */}
        {answers.length > 0 && (
          <div className="space-y-2">
            {answers.map((a, i) => (
              <div key={i} className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="text-xs font-medium text-muted-foreground">{a.topic}</p>
                <p className="mt-0.5">{a.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* 現在の質問 */}
        <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
          <div className="flex items-start gap-2">
            <Bot className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
            <div className="flex-1 space-y-3">
              <p className="text-sm font-medium">{current.question}</p>
              {current.choices && (
                <div className="flex flex-wrap gap-2">
                  {current.choices.map((c) => (
                    <button key={c} type="button" onClick={() => appendChoice(c)}>
                      <Badge variant="outline" className="cursor-pointer">
                        + {c}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
              <Textarea
                rows={3}
                placeholder={current.placeholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoFocus
              />
            </div>
          </div>
        </div>
      </div>

      <StepFooterNav>
        <BackLink href="/diagnose/result" label="診断結果に戻る" />
        <Button onClick={handleNext} disabled={!input.trim()}>
          {index + 1 < total ? (
            <>次の質問へ <ArrowRight className="ml-1 h-4 w-4" /></>
          ) : (
            "回答を終えて下書きを作成"
          )}
        </Button>
      </StepFooterNav>
    </StepShell>
  );
}
