"use client";

import { toast } from "sonner";
import { Copy, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FORM2_SECTIONS } from "@/lib/domain/form2";
import type { Form2Draft } from "@/lib/domain/types";

/** 様式2下書きの書き出し操作（PDF保存／印刷・コピー）。ステップ6・7で共用。 */
export function DraftExportActions({
  draft,
  disabled,
}: {
  draft: Form2Draft;
  disabled?: boolean;
}) {
  async function handleCopy() {
    const text = FORM2_SECTIONS.map(
      (s) => `■ ${s.title}\n${(draft[s.key] ?? "").trim()}`,
    ).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("下書きをコピーしました。");
    } catch {
      toast.error("コピーに失敗しました。");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" onClick={() => window.print()} disabled={disabled}>
        <FileDown className="mr-1 h-4 w-4" /> PDFで保存／印刷
      </Button>
      <Button variant="outline" size="sm" onClick={handleCopy} disabled={disabled}>
        <Copy className="mr-1 h-4 w-4" /> コピー
      </Button>
      <span className="text-xs text-muted-foreground">
        印刷ダイアログで「PDFとして保存」を選べます。
      </span>
    </div>
  );
}
