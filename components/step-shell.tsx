import Link from "next/link";
import { cn } from "@/lib/utils";

const STEPS = [
  { href: "/", label: "はじめに" },
  { href: "/diagnose/basic", label: "基本情報" },
  { href: "/diagnose/needs", label: "補助金の使い道" },
  { href: "/diagnose/result", label: "診断結果" },
  { href: "/draft/chat", label: "AIヒアリング" },
  { href: "/draft/output", label: "下書き" },
  { href: "/next-steps", label: "次のステップ" },
];

export function StepShell({
  current,
  title,
  description,
  children,
}: {
  /** 1始まりの現在ステップ。 */
  current: number;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
      <nav className="print:hidden mb-6 flex flex-wrap gap-1.5 text-xs">
        {STEPS.map((s, i) => {
          const step = i + 1;
          const done = step < current;
          const active = step === current;
          return (
            <span
              key={s.href}
              className={cn(
                "rounded-full border px-2.5 py-1",
                active && "border-purple-600 bg-purple-600 text-white",
                done && "border-purple-300 bg-purple-100 text-purple-700",
                !active && !done && "border-border bg-muted text-muted-foreground",
              )}
            >
              {step}. {s.label}
            </span>
          );
        })}
      </nav>

      <header className="print:hidden mb-6">
        <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
        {description && (
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        )}
      </header>

      {children}
    </main>
  );
}

/** 「最新確認」の注意書き（SPEC §7 / §3.5）。 */
export function LatestCheckNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      ※ 金額・補助率・日程・要件は予算枠や年度更新で変わります。必ず最新の公募要領／自治体の一次情報でご確認ください。
    </p>
  );
}

/** 戻る/進むのフッターナビ。 */
export function StepFooterNav({ children }: { children: React.ReactNode }) {
  return (
    <div className="print:hidden mt-8 flex items-center justify-between gap-3 border-t pt-4">
      {children}
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-sm text-muted-foreground underline-offset-4 hover:underline"
    >
      ← {label}
    </Link>
  );
}
