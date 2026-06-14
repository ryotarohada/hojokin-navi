"use client";

import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import {
  StepShell,
  StepFooterNav,
  BackLink,
  LatestCheckNote,
} from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  BUSINESS_CATEGORIES,
  judgeSmallBusiness,
} from "@/lib/domain/eligibility";
import { useAppStore } from "@/lib/store";
import type { OrgType } from "@/lib/domain/types";

export default function BasicInfoPage() {
  const router = useRouter();
  const setBasicInfo = useAppStore((s) => s.setBasicInfo);

  // 値→日本語ラベルのマップ。Select の trigger に英語の値ではなくラベルを表示させる。
  const categoryItems = useMemo(
    () =>
      Object.fromEntries(BUSINESS_CATEGORIES.map((c) => [c.value, c.label])),
    [],
  );

  const [businessCategory, setBusinessCategory] = useState("");
  const [employeeCount, setEmployeeCount] = useState("");
  const [municipality, setMunicipality] = useState("福山市");
  const [orgType, setOrgType] = useState<OrgType>("individual");

  // 従業員数・業種が揃った時点で即時判定（SPEC §3.2 / 画面[2]）。
  const eligibility = useMemo(() => {
    if (!businessCategory || employeeCount === "") return null;
    const n = Number(employeeCount);
    return judgeSmallBusiness({ businessCategory, employeeCount: n });
  }, [businessCategory, employeeCount]);

  const canProceed = eligibility !== null;

  function handleNext() {
    if (!eligibility) return;
    setBasicInfo(
      {
        businessCategory,
        employeeCount: Number(employeeCount),
        municipality,
        orgType,
      },
      eligibility
    );
    router.push(
      eligibility.eligible ? "/diagnose/needs" : "/diagnose/basic/not-eligible"
    );
  }

  return (
    <StepShell
      current={2}
      title="基本情報を入力"
      description="小規模事業者に該当するかを、持続化補助金の要件に基づいて判定します。"
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="category">業種（事業実態を選択）</Label>
          <Select
            items={categoryItems}
            value={businessCategory}
            onValueChange={(v) => setBusinessCategory(v ?? "")}
          >
            <SelectTrigger id="category" className="w-full">
              <SelectValue placeholder="業種を選択" />
            </SelectTrigger>
            <SelectContent>
              {BUSINESS_CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            日本標準産業分類の名称ではなく、実際の事業内容で選びます。区分が難しい場合は「その他」を選んでください。
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="employees">常時使用する従業員数</Label>
          <Input
            id="employees"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="例：3"
            value={employeeCount}
            onChange={(e) => setEmployeeCount(e.target.value)}
            className="w-40"
          />
          <p className="text-xs text-muted-foreground">
            会社の代表者・役員や個人事業主本人は通常含めません。
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="municipality">所在地（市区町村）</Label>
          <Input
            id="municipality"
            placeholder="例：福山市"
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
            className="w-60"
          />
        </div>

        <div className="space-y-2">
          <Label>法人／個人</Label>
          <RadioGroup
            value={orgType}
            onValueChange={(v) => setOrgType(v as OrgType)}
            className="flex gap-6"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="individual" id="individual" />
              <Label htmlFor="individual" className="font-normal">
                個人事業主
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="corporation" id="corporation" />
              <Label htmlFor="corporation" className="font-normal">
                法人
              </Label>
            </div>
          </RadioGroup>
        </div>

        {eligibility && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
              eligibility.eligible
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-red-300 bg-red-50 text-red-900"
            }`}
          >
            {eligibility.eligible ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p>{eligibility.reason}</p>
          </div>
        )}

        {/* <LatestCheckNote /> */}
      </div>

      <StepFooterNav>
        <BackLink href="/" label="はじめに戻る" />
        <Button onClick={handleNext} disabled={!canProceed}>
          次へ
        </Button>
      </StepFooterNav>
    </StepShell>
  );
}
