"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { toast } from "sonner";
import {
  Loader2,
  Sparkles,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import {
  StepShell,
  StepFooterNav,
  BackLink,
  LatestCheckNote,
} from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Form2Document } from "@/components/form2-document";
import { DraftExportActions } from "@/components/draft-export-actions";
import {
  FORM2_SECTIONS,
  PROJECT_NAME_KEY,
  PROJECT_NAME_MAX_LENGTH,
  REVIEW_CRITERIA,
} from "@/lib/domain/form2";
import { Form2DraftSchema } from "@/lib/ai/schemas";
import { getSubsidy } from "@/lib/data/subsidies";
import { useAppStore } from "@/lib/store";
import { apiUrl } from "@/lib/utils";
import type { ReviewResult } from "@/lib/domain/types";

export default function OutputPage() {
  const router = useRouter();
  const {
    selectedSubsidyId,
    basicInfo,
    answers,
    draft,
    setDraft,
    updateSection,
    addAnswer,
    review,
    setReview,
  } = useAppStore();

  const subsidy = selectedSubsidyId ? getSubsidy(selectedSubsidyId) : undefined;
  const [reviewing, setReviewing] = useState(false);
  const startedRef = useRef(false);

  const { object, submit, isLoading } = useObject({
    api: apiUrl("/api/draft/generate"),
    schema: Form2DraftSchema,
  });

  function runGenerate() {
    setReview(null);
    submit({
      subsidyId: selectedSubsidyId,
      basicInfo,
      industry: basicInfo?.businessCategory,
      answers,
    });
  }

  // 初回マウントで自動生成（ヒアリング完了後の遷移を想定）。
  useEffect(() => {
    if (!selectedSubsidyId) {
      router.replace("/diagnose/result");
      return;
    }
    if (!startedRef.current) {
      startedRef.current = true;
      if (Object.keys(draft).length === 0) runGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubsidyId]);

  // ストリーミング中の部分オブジェクトをストアへ反映。
  useEffect(() => {
    if (object) {
      const filled: Record<string, string> = {};
      for (const s of FORM2_SECTIONS) {
        const v = (object as Record<string, unknown>)[s.key];
        if (typeof v === "string") filled[s.key] = v;
      }
      setDraft({ ...filled });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [object]);

  async function handleReview() {
    setReviewing(true);
    try {
      const res = await fetch(apiUrl("/api/draft/review"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subsidyId: selectedSubsidyId,
          draft,
          basicInfo,
        }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: "" }));
        throw new Error(error || `エラー (${res.status})`);
      }
      const data = (await res.json()) as ReviewResult;
      setReview(data);
      toast.success("AIが審査観点でレビューしました。");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "レビューに失敗しました。"
      );
    } finally {
      setReviewing(false);
    }
  }

  function answerFollowUp(question: string, value: string) {
    if (!value.trim()) return;
    addAnswer({ topic: `追質問: ${question}`, content: value.trim() });
    toast.success("回答を追加しました。「この回答で作り直す」で反映できます。");
  }

  const projectName = draft[PROJECT_NAME_KEY] ?? "";
  const projectNameOver = projectName.length > PROJECT_NAME_MAX_LENGTH;

  return (
    <StepShell
      current={6}
      title="様式2（経営計画書）下書き 編集"
      description={
        <>
          {subsidy?.name ?? "持続化補助金"}
          の様式2の構成に厳密に沿ってAIが下書きしました。
          <br />
          各項目を編集して清書してください。AIレビュー機能を活用することもお勧めします。
        </>
      }
    >
      {/* 操作バー */}
      <div className="print:hidden mb-4 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleReview}
          disabled={isLoading || reviewing}
          className="border-purple-300 bg-purple-50 font-semibold text-purple-700 hover:bg-purple-100 hover:text-purple-800"
        >
          {reviewing ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin text-purple-600" />{" "}
              レビュー中…
            </>
          ) : (
            <>
              <Sparkles className="mr-1 h-4 w-4 text-purple-600" />{" "}
              AIに弱点を聞く
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={runGenerate}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" /> 生成中…
            </>
          ) : (
            <>
              <RefreshCw className="mr-1 h-4 w-4" /> 回答を再生成する
            </>
          )}
        </Button>
        {/* <DraftExportActions draft={draft} disabled={isLoading} /> */}
      </div>

      {/* AIレビュー結果（弱点＋追質問） */}
      {review && (
        <div className="print:hidden mb-6 rounded-lg border border-amber-300 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <Sparkles className="h-4 w-4" />{" "}
            AIの改善提案（たたき台を磨くための指摘）
          </div>
          {review.weaknesses.length > 0 && (
            <ul className="mt-2 space-y-1.5 text-sm text-amber-900">
              {review.weaknesses.map((w, i) => {
                const label =
                  REVIEW_CRITERIA.find((c) => c.key === w.criterionKey)
                    ?.label ?? w.criterionKey;
                return (
                  <li key={i} className="flex gap-2">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <span className="font-medium">[{label}] </span>
                      {w.issue}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {review.followUpQuestions.length > 0 && (
            <div className="mt-4 space-y-3">
              <p className="text-xs font-medium text-amber-900">
                あなたの言葉で答えると、下書きがより具体的になります：
              </p>
              {review.followUpQuestions.map((q, i) => (
                <FollowUpItem
                  key={i}
                  question={q.question}
                  choices={q.choices}
                  onAnswer={(v) => answerFollowUp(q.question, v)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 様式2 編集ビュー（画面用） */}
      <div className="print:hidden space-y-6">
        {(["management_plan", "subsidy_plan"] as const).map((part) => (
          <section key={part} className="space-y-4">
            <h2 className="border-b-2 border-purple-200 pb-1.5 text-lg font-bold text-purple-700">
              {part === "management_plan" ? "経営計画" : "補助事業計画"}
            </h2>
            {FORM2_SECTIONS.filter((s) => s.part === part).map((s) => {
              const value = draft[s.key] ?? "";
              const isProjectName = s.key === PROJECT_NAME_KEY;
              return (
                <div key={s.key} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">
                      {s.title}
                      {s.required ? (
                        <span className="ml-1 text-red-500">*</span>
                      ) : (
                        <span className="ml-1 text-xs text-muted-foreground">
                          （任意）
                        </span>
                      )}
                    </label>
                    {isProjectName && (
                      <span
                        className={`text-xs ${
                          projectNameOver
                            ? "text-red-500"
                            : "text-muted-foreground"
                        }`}
                      >
                        {projectName.length} / {PROJECT_NAME_MAX_LENGTH} 文字
                      </span>
                    )}
                  </div>
                  <Textarea
                    rows={isProjectName ? 2 : 4}
                    value={value}
                    placeholder={isLoading ? "生成中…" : s.hint}
                    onChange={(e) => updateSection(s.key, e.target.value)}
                    className={
                      isProjectName && projectNameOver
                        ? "border-red-400"
                        : undefined
                    }
                  />
                </div>
              );
            })}
          </section>
        ))}
        {/* <LatestCheckNote /> */}
      </div>

      {/* 印刷用ビュー（PDF保存） */}
      <Form2Document
        draft={draft}
        subsidyName={subsidy?.name}
        className="hidden print:block"
      />

      <StepFooterNav>
        <BackLink href="/draft/chat" label="ヒアリングに戻る" />
        <Button onClick={() => router.push("/next-steps")}>
          次のステップへ <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </StepFooterNav>
    </StepShell>
  );
}

function FollowUpItem({
  question,
  choices,
  onAnswer,
}: {
  question: string;
  choices?: string[];
  onAnswer: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <div className="rounded-md border border-amber-200 bg-white p-3">
      <p className="text-sm">{question}</p>
      {choices && choices.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {choices.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setValue((p) => (p ? `${p}、${c}` : c))}
            >
              <Badge variant="outline" className="cursor-pointer">
                + {c}
              </Badge>
            </button>
          ))}
        </div>
      )}
      <div className="mt-2 flex items-end gap-2">
        <Textarea
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="一言で答えてOKです"
          className="flex-1"
        />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            onAnswer(value);
            setValue("");
          }}
        >
          追加
        </Button>
      </div>
      <Separator className="mt-3" />
    </div>
  );
}
