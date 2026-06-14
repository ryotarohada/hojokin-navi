"use client";

import { create } from "zustand";
import type {
  BasicInfo,
  DiagnosisCard,
  EligibilityResult,
  Form2Draft,
  ReviewResult,
  Subsidy,
} from "@/lib/domain/types";

/** 診断カード＋制度マスタを束ねた表示用型（API応答の形）。 */
export interface DiagnosisCardWithSubsidy extends DiagnosisCard {
  subsidy: Subsidy;
}

/** ヒアリングで集めた事業者の言葉（生成・再生成の入力）。 */
export interface HearingAnswer {
  topic: string;
  content: string;
}

interface AppState {
  // [2] 基本情報
  basicInfo: BasicInfo | null;
  eligibility: EligibilityResult | null;
  setBasicInfo: (info: BasicInfo, eligibility: EligibilityResult) => void;

  // [3] 補助金の使い道
  tags: string[];
  freeText: string;
  setNeeds: (tags: string[], freeText: string) => void;

  // [4] 診断結果
  cards: DiagnosisCardWithSubsidy[];
  selectedSubsidyId: string | null;
  setCards: (cards: DiagnosisCardWithSubsidy[]) => void;
  selectSubsidy: (id: string) => void;

  // [5] ヒアリング
  answers: HearingAnswer[];
  addAnswer: (a: HearingAnswer) => void;

  // [6] ドラフト / レビュー
  draft: Form2Draft;
  setDraft: (draft: Form2Draft) => void;
  updateSection: (key: string, value: string) => void;
  review: ReviewResult | null;
  setReview: (r: ReviewResult | null) => void;

  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  basicInfo: null,
  eligibility: null,
  setBasicInfo: (basicInfo, eligibility) => set({ basicInfo, eligibility }),

  tags: [],
  freeText: "",
  setNeeds: (tags, freeText) => set({ tags, freeText }),

  cards: [],
  selectedSubsidyId: null,
  setCards: (cards) => set({ cards }),
  selectSubsidy: (selectedSubsidyId) => set({ selectedSubsidyId }),

  answers: [],
  addAnswer: (a) => set((s) => ({ answers: [...s.answers, a] })),

  draft: {},
  setDraft: (draft) => set({ draft }),
  updateSection: (key, value) =>
    set((s) => ({ draft: { ...s.draft, [key]: value } })),
  review: null,
  setReview: (review) => set({ review }),

  reset: () =>
    set({
      basicInfo: null,
      eligibility: null,
      tags: [],
      freeText: "",
      cards: [],
      selectedSubsidyId: null,
      answers: [],
      draft: {},
      review: null,
    }),
}));
