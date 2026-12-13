import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Eye,
  FileText,
  Files,
  Lock,
  PenLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Language } from "../types";

interface AboutCopy {
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  intro: string;
  primary: string;
  secondary: string;
  stats: { value: string; label: string }[];
  principlesEyebrow: string;
  principlesTitle: string;
  principlesDesc: string;
  principles: { title: string; desc: string }[];
  flowEyebrow: string;
  flowTitle: string;
  flowDesc: string;
  steps: { title: string; desc: string }[];
  privacyTitle: string;
  privacyDesc: string;
  privacyPoints: string[];
  ctaTitle: string;
  ctaDesc: string;
  ctaPrimary: string;
  back: string;
  cardBadge: string;
  cardFooter: string;
  cardChips: string[];
}

const copy: Record<Language, AboutCopy> = {
  zh: {
    eyebrow: "关于极简历",
    titleLead: "把时间花在内容上，",
    titleAccent: "排版交给工具",
    intro:
      "极简历是一套面向正式求职场景的简历制作工具：为不同岗位创建多份简历，编辑自动保存在浏览器，实时预览 A4 排版，然后直接导出可投递的 PDF。",
    primary: "开始制作",
    secondary: "查看我的简历",
    stats: [
      { value: "6", label: "种简历风格" },
      { value: "2", label: "种界面语言" },
      { value: "100%", label: "数据留在本地" },
      { value: "0", label: "注册与登录" },
    ],
    principlesEyebrow: "设计原则",
    principlesTitle: "少一点配置，多一点专注",
    principlesDesc:
      "所有界面决策都围绕一件事：让你更快得到一份可以直接投递的简历。",
    principles: [
      {
        title: "专注内容",
        desc: "编辑器只保留必要字段，模块展开与折叠让长表单不再打断思路。",
      },
      {
        title: "真实排版",
        desc: "预览使用真实 A4 几何与分页引擎，跨页标题与模块栏自动补齐。",
      },
      {
        title: "一步导出",
        desc: "内置打印设置提醒，背景色块与分页一次处理到位，不产出半成品。",
      },
      {
        title: "本地优先",
        desc: "没有账号与云端，编辑自动保存在当前浏览器，还可整库导出备份。",
      },
    ],
    flowEyebrow: "使用流程",
    flowTitle: "三步得到可投递的简历",
    flowDesc: "不需要学习排版软件，也不用手动调整分页。",
    steps: [
      {
        title: "新建简历",
        desc: "选择空白或示例内容，挑一个风格，创建后直接进入工作台。",
      },
      {
        title: "填内容",
        desc: "按模块编辑基本信息与经历，支持 Markdown，右侧实时预览。",
      },
      {
        title: "导出 PDF",
        desc: "按弹窗提示完成打印设置，导出的 PDF 与预览完全一致。",
      },
    ],
    privacyTitle: "隐私不是附加项",
    privacyDesc:
      "极简历不需要注册，不收集个人信息，也不会上传简历内容。所有数据都保存在当前浏览器的本地存储中，清空即删除；需要迁移时，导出整库备份即可恢复。",
    privacyPoints: ["无账号体系", "无云端上传", "无第三方埋点"],
    ctaTitle: "准备好开始了吗？",
    ctaDesc: "新建一份简历，或继续编辑之前保存的内容。",
    ctaPrimary: "开始制作",
    back: "返回简历库",
    cardBadge: "100% 本地",
    cardFooter: "no server · no tracking · offline ready",
    cardChips: ["真实 A4", "PDF 导出", "Markdown", "多页分页"],
  },
  en: {
    eyebrow: "About Minimal Resume",
    titleLead: "Spend time on the content, ",
    titleAccent: "let the tool handle layout",
    intro:
      "Minimal Resume is a resume builder for serious job applications: keep a separate resume for each role, edit with automatic local saving, preview the real A4 layout live, and export a deliverable PDF.",
    primary: "Start Building",
    secondary: "Open My Resumes",
    stats: [
      { value: "6", label: "Resume styles" },
      { value: "2", label: "Interface languages" },
      { value: "100%", label: "Data stays local" },
      { value: "0", label: "Sign-ups required" },
    ],
    principlesEyebrow: "Design principles",
    principlesTitle: "Less configuration, more focus",
    principlesDesc:
      "Every interface decision serves one goal: getting you to a resume you can send out, faster.",
    principles: [
      {
        title: "Content first",
        desc: "Only the essential fields stay visible, with collapsible sections for long forms.",
      },
      {
        title: "Real layout",
        desc: "The preview uses true A4 geometry and pagination, with repeated section bars across pages.",
      },
      {
        title: "One-step export",
        desc: "Built-in print reminders keep background colors and page breaks intact.",
      },
      {
        title: "Local first",
        desc: "No accounts or cloud. Edits save to this browser automatically, with a full-library backup you can export.",
      },
    ],
    flowEyebrow: "How it works",
    flowTitle: "A send-ready resume in three steps",
    flowDesc: "No layout software to learn, no manual pagination to fight.",
    steps: [
      {
        title: "New resume",
        desc: "Start blank or from sample content, pick a style, and jump straight into the workspace.",
      },
      {
        title: "Fill in content",
        desc: "Edit sections with Markdown support and see the A4 preview live.",
      },
      {
        title: "Export PDF",
        desc: "Follow the print dialog hints and get a PDF that matches the preview.",
      },
    ],
    privacyTitle: "Privacy is not an add-on",
    privacyDesc:
      "Minimal Resume requires no account, collects no personal information, and never uploads your resume. Everything is stored in your browser's local storage; export a full backup whenever you need to move.",
    privacyPoints: ["No accounts", "No cloud upload", "No third-party tracking"],
    ctaTitle: "Ready to start?",
    ctaDesc: "Create a new resume, or pick up where you left off.",
    ctaPrimary: "Start Building",
    back: "Back to Library",
    cardBadge: "100% local",
    cardFooter: "no server · no tracking · offline ready",
    cardChips: ["True A4", "PDF export", "Markdown", "Multi-page"],
  },
};

const principleIcons = [PenLine, Eye, Download, Lock];

export const AboutPage = ({ language }: { language: Language }) => {
  const labels = copy[language];

  return (
    <main className="flex flex-1 flex-col">
      {/* hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 bg-brand-glow" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]"
          aria-hidden="true"
        />
        <div
          className="absolute -right-24 top-10 size-72 rounded-full bg-brand-to/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:pb-20 lg:pt-20">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card/80 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur">
              <Sparkles className="size-3 text-primary" />
              {labels.eyebrow}
            </span>
            <h1 className="text-balance text-3xl font-bold leading-[1.14] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              {labels.titleLead}
              <span className="mt-1 block text-brand-gradient">{labels.titleAccent}</span>
            </h1>
            <p className="max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              {labels.intro}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" className="shadow-lg shadow-primary/25" asChild>
                <Link to="/" state={{ create: true }}>
                  {labels.primary}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/">
                  <Files className="size-4" />
                  {labels.secondary}
                </Link>
              </Button>
            </div>
          </div>

          {/* 品牌信息卡 */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rounded-[2rem] bg-brand-gradient opacity-10 blur-2xl" />
            <div className="relative rounded-2xl border bg-card p-6 shadow-brand">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-sm font-semibold">
                  <img
                    className="size-8"
                    src={`${import.meta.env.BASE_URL}favicon.svg`}
                    alt=""
                  />
                  {language === "zh" ? "极简历" : "Minimal Resume"}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <Lock className="size-2.5" />
                  {labels.cardBadge}
                </span>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {labels.cardChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border bg-muted/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-6 rounded-xl border bg-muted/30 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="h-2.5 w-24 rounded-sm bg-foreground/75" />
                    <div className="mt-1.5 h-1.5 w-16 rounded-sm bg-primary/60" />
                  </div>
                  <div className="size-9 rounded-md bg-primary/10 ring-1 ring-primary/20" />
                </div>
                <div className="mt-3 space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-border" />
                  <div className="h-1.5 w-4/5 rounded-full bg-border" />
                </div>
                <div className="mt-4 flex items-center gap-1.5">
                  <span className="h-4 w-1 rounded-full bg-primary" />
                  <span className="h-4 flex-1 rounded-sm bg-primary/10" />
                </div>
                <div className="mt-2 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-border" />
                  <div className="h-1.5 w-11/12 rounded-full bg-border" />
                  <div className="h-1.5 w-3/4 rounded-full bg-border" />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t pt-4 text-[11px] text-muted-foreground">
                <ShieldCheck className="size-3.5 text-emerald-500" />
                {labels.cardFooter}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 数字 */}
      <div className="border-b bg-card/60">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 px-4 sm:grid-cols-4 sm:[&>*+*]:border-l sm:[&>*+*]:border-border/70">
          {labels.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1 px-2 py-6 sm:px-6 sm:first:pl-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {stat.value}
              </span>
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 设计原则 */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 lg:py-20">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            {labels.principlesEyebrow}
          </span>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {labels.principlesTitle}
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">{labels.principlesDesc}</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {labels.principles.map((principle, index) => {
            const Icon = principleIcons[index] ?? PenLine;
            return (
              <div
                key={principle.title}
                className="group flex gap-4 rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4.5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{principle.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {principle.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 使用流程 */}
      <section className="border-y bg-muted/30">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 lg:py-20">
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              {labels.flowEyebrow}
            </span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{labels.flowTitle}</h2>
            <p className="max-w-xl text-sm text-muted-foreground">{labels.flowDesc}</p>
          </div>

          <div className="relative mt-10 grid gap-4 lg:grid-cols-3">
            <div
              className="absolute left-0 right-0 top-9 hidden border-t border-dashed lg:block"
              aria-hidden="true"
            />
            {labels.steps.map((step, index) => (
              <div
                key={step.title}
                className="relative flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-xs"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 隐私 */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 lg:py-20">
        <div className="relative overflow-hidden rounded-3xl border bg-card px-6 py-10 sm:px-10 lg:px-14">
          <div
            className="absolute -right-20 -top-24 size-72 rounded-full bg-primary/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex max-w-2xl flex-col items-start gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="size-5" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight">{labels.privacyTitle}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {labels.privacyDesc}
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {labels.privacyPoints.map((point) => (
                  <span
                    key={point}
                    className="rounded-full border bg-background px-3 py-1 text-[11px] font-medium text-muted-foreground"
                  >
                    {point}
                  </span>
                ))}
              </div>
            </div>
            <div className="hidden shrink-0 items-center justify-center lg:flex">
              <span className="flex size-36 items-center justify-center rounded-full border-2 border-dashed border-primary/20">
                <span className="flex size-24 items-center justify-center rounded-full bg-primary/5">
                  <FileText className="size-9 text-primary/70" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 px-6 py-12 text-center sm:px-10">
          <div
            className="absolute inset-0 bg-grid opacity-20 [mask-image:radial-gradient(60%_60%_at_50%_0%,black,transparent)]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-center gap-3">
            <h2 className="text-balance text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {labels.ctaTitle}
            </h2>
            <p className="max-w-md text-sm text-white/80">{labels.ctaDesc}</p>
            <Button
              size="lg"
              className="mt-2 bg-white text-zinc-900 shadow-lg hover:bg-white/90"
              asChild
            >
              <Link to="/" state={{ create: true }}>
                {labels.ctaPrimary}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            {labels.back}
          </Link>
        </div>
      </section>
    </main>
  );
};
