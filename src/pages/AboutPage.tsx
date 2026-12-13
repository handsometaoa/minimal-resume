import { ArrowUpRight, Files, Lock, Save, Sparkles } from "lucide-react";
import type { Language } from "../types";

const GITHUB_URL = "https://github.com/handsometaoa/minimal-resume";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

interface AboutCopy {
  eyebrow: string;
  title: string;
  intro: string;
  points: { title: string; desc: string }[];
  github: string;
}

const copy: Record<Language, AboutCopy> = {
  zh: {
    eyebrow: "关于极简历",
    title: "精简有力，简历好看更耐看",
    intro:
      "极简历是一款本地优先的简历工具：自由分类保存多份简历，编辑自动保存，实时预览 A4 排版，并导出可投递的 PDF。",
    points: [
      {
        title: "多份简历",
        desc: "想怎么分类就怎么分类，每份内容、风格与模块顺序独立保存。",
      },
      {
        title: "自动保存",
        desc: "编辑写入本地浏览器，关掉页面也不会丢。",
      },
      {
        title: "本地与备份",
        desc: "数据不上传服务器，支持整库导出与导入。",
      },
    ],
    github: "GitHub 仓库",
  },
  en: {
    eyebrow: "About Minimal Resume",
    title: "Concise and sharp, a resume that lasts",
    intro:
      "Minimal Resume is a local-first resume tool: keep multiple resumes organized your way, save edits automatically, preview the real A4 layout, and export a deliverable PDF.",
    points: [
      {
        title: "Multiple resumes",
        desc: "Organize them however you like — each keeps its own content, style, and section order.",
      },
      {
        title: "Auto-save",
        desc: "Edits are written to this browser, so closing the tab is safe.",
      },
      {
        title: "Local & backed up",
        desc: "Nothing is uploaded, with full-library export and import.",
      },
    ],
    github: "GitHub Repository",
  },
};

const pointIcons = [Files, Save, Lock];

export const AboutPage = ({ language }: { language: Language }) => {
  const labels = copy[language];

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-12 sm:py-16">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
        <Sparkles className="size-3 text-primary" />
        {labels.eyebrow}
      </span>

      <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
        {labels.title}
      </h1>
      <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
        {labels.intro}
      </p>

      <div className="mt-8 flex flex-col gap-2.5">
        {labels.points.map((point, index) => {
          const Icon = pointIcons[index] ?? Files;
          return (
            <div key={point.title} className="flex gap-3 rounded-xl border bg-card p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">{point.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {point.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noreferrer"
        className="mt-8 inline-flex w-fit items-center gap-2 rounded-lg border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted/50 hover:text-foreground"
      >
        <GithubIcon className="size-4" />
        {labels.github}
        <ArrowUpRight className="size-3.5 text-muted-foreground/60" />
      </a>
    </main>
  );
};
