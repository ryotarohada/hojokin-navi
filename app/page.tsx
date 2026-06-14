import Link from "next/link";
import { ArrowRight, FileText, MessagesSquare, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-16">
      <p className="text-sm font-medium text-primary">WAVES</p>
      <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-3xl">
        小規模事業者持続化補助金 診断+申請書 AI作成デモ
      </h1>
      <p className="mt-4 text-base text-muted-foreground">
        数問のヒアリングで該当・併用候補の補助金を診断し、
        <br />
        小規模事業者持続化補助金の
        <strong>様式2（経営計画書兼補助事業計画書①）</strong>
        の下書きを<strong>AIが生成</strong>します。
        <br />
        <strong>
          事業者の申請ハードルを下げ、経営指導員の確認・助言を効率化
        </strong>
        します。
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: FileText,
            title: "数ステップで書類を作成",
            body: "事業に関する情報を入力するだけで、AIが計画書を生成します。",
          },
          {
            icon: MessagesSquare,
            title: "やり取りを効率化",
            body: "補助金制度の担当者向けの内容で生成するので、差し戻し等の往復の手間が軽減されます。",
          },
          {
            icon: Sparkles,
            title: "提出前に完成度を高める",
            body: "AIが審査の観点から弱い部分を指摘し、追加の質問であなたの強みを引き出します。",
          },
        ].map((f) => (
          <Card key={f.title}>
            <CardContent className="pt-5">
              <f.icon className="h-5 w-5 text-purple-600" />
              <h3 className="mt-2 text-sm font-semibold">{f.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{f.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10">
        <Link href="/diagnose/basic" className={buttonVariants({ size: "lg" })}>
          開始する <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
