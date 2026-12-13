import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Check,
  FileDown,
  Files,
  FolderKanban,
  GraduationCap,
  Lock,
  MonitorPlay,
  Plus,
  Save,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getThemePreset } from "../lib/themePresets";
import type { Language } from "../types";

interface FeatureItem {
  title: string;
  desc: string;
}

interface HomeCopy {
  badge: string;
  titleLead: string;
  titleAccent: string;
  openLibrary: string;
  createResume: string;
  steps: string[];
  features: FeatureItem[];
  privacyEyebrow: string;
  privacyTitle: string;
  privacyDesc: string;
  privacyPoints: string[];
  privacyBadge: string;
  privacyFiles: string[];
  ctaTitle: string;
  ctaDesc: string;
  ctaPrimary: string;
  footerTagline: string;
  footerProduct: string;
  footerLibrary: string;
  footerAbout: string;
  footerCopyright: string;
  preview: {
    windowTitle: string;
    export: string;
    editor: string;
    previewChip: string;
    localChip: string;
    name: string;
    role: string;
    avatar: string;
    contact: string;
    contactAlt: string;
    editorSections: string[];
    blocks: { section: string; entry: string; date: string }[];
  };
}

const copy: Record<Language, HomeCopy> = {
  zh: {
    badge: "本地 · 离线 · 极简 · 免费",
    titleLead: "精简有力，",
    titleAccent: "简历好看更耐看",
    openLibrary: "打开我的简历",
    createResume: "新建简历",
    steps: ["新建简历", "填写内容", "导出 PDF"],
    features: [
      { title: "多份简历", desc: "想怎么分就怎么分，随时切换，互不覆盖。" },
      { title: "自动保存", desc: "每次修改写入本地浏览器，关掉页面也不丢。" },
      { title: "实时 A4 预览", desc: "编辑与真实分页同步，所见即打印效果。" },
      { title: "一键导出 PDF", desc: "内置打印设置提醒，色块与分页一次到位。" },
    ],
    privacyEyebrow: "数据保障",
    privacyTitle: "存得久，也带得走",
    privacyDesc:
      "简历自动保存在当前浏览器，不上传服务器。需要换设备或清理缓存前，导出整库备份即可完整恢复。",
    privacyPoints: [
      "编辑自动写入本地，关闭页面不丢",
      "整库 JSON 备份，可随时导入恢复",
      "不收集任何个人信息与埋点",
    ],
    privacyBadge: "100% 本地",
    privacyFiles: ["resume-a.json", "resume-b.json", "library-backup.json"],
    ctaTitle: "准备好开始了吗？",
    ctaDesc: "打开我的简历，继续编辑或新建一份。",
    ctaPrimary: "打开我的简历",
    footerTagline: "精简有力，简历好看更耐看",
    footerProduct: "产品",
    footerLibrary: "我的简历",
    footerAbout: "关于极简历",
    footerCopyright: "极简历 · 做让人想看的简历",
    preview: {
      windowTitle: "极简历 · 工作台",
      export: "导出 PDF",
      editor: "内容编辑",
      previewChip: "实时 A4 预览",
      localChip: "仅本地保存",
      name: "林 一",
      role: "产品设计师",
      avatar: "头像",
      contact: "电话：138 0000 0000　|　邮箱：linyi@example.com",
      contactAlt: "城市：上海　|　求职意向：产品设计师",
      editorSections: ["基本信息", "教育经历", "工作经历", "项目经历", "技能标签"],
      blocks: [
        { section: "教育经历", entry: "华东理工大学 · 视觉传达", date: "2014 – 2018" },
        { section: "工作经历", entry: "某互联网公司 · 产品设计师", date: "2021 – 至今" },
        { section: "项目经历", entry: "设计系统重构与组件规范", date: "2023" },
      ],
    },
  },
  en: {
    badge: "Local · Offline · Minimal · Free",
    titleLead: "Concise and sharp, ",
    titleAccent: "a resume that lasts",
    openLibrary: "Open My Resumes",
    createResume: "New Resume",
    steps: ["New resume", "Fill in content", "Export PDF"],
    features: [
      { title: "Multiple resumes", desc: "Organize them however you like — switch anytime, no overwriting." },
      { title: "Auto-save", desc: "Every edit is written locally, so closing the tab is safe." },
      { title: "Live A4 preview", desc: "Editing stays in sync with real pagination and print output." },
      { title: "One-click PDF", desc: "Built-in print reminders keep colors and page breaks intact." },
    ],
    privacyEyebrow: "Data safety",
    privacyTitle: "Stored safely, portable too",
    privacyDesc:
      "Resumes are saved in this browser and never uploaded. Before switching devices or clearing storage, export a full backup and restore it anytime.",
    privacyPoints: [
      "Edits save locally — closing the tab is safe",
      "A full JSON backup you can import anytime",
      "No personal data or tracking collected",
    ],
    privacyBadge: "100% local",
    privacyFiles: ["resume-a.json", "resume-b.json", "library-backup.json"],
    ctaTitle: "Ready to start?",
    ctaDesc: "Open your library to continue or start a new resume.",
    ctaPrimary: "Open My Resumes",
    footerTagline: "Concise and sharp, a resume that lasts.",
    footerProduct: "Product",
    footerLibrary: "My Resumes",
    footerAbout: "About",
    footerCopyright: "Minimal Resume · Resumes worth reading",
    preview: {
      windowTitle: "Minimal Resume · Workspace",
      export: "Export PDF",
      editor: "Editor",
      previewChip: "Live A4 preview",
      localChip: "Local only",
      name: "Lin Yi",
      role: "Product Designer",
      avatar: "Photo",
      contact: "Phone: 138 0000 0000　|　Email: linyi@example.com",
      contactAlt: "Location: Shanghai　|　Target: Product Designer",
      editorSections: ["Profile", "Education", "Experience", "Projects", "Skills"],
      blocks: [
        { section: "Education", entry: "ECUST · Visual Communication", date: "2014 – 2018" },
        { section: "Experience", entry: "Internet Co. · Product Designer", date: "2021 – Now" },
        { section: "Projects", entry: "Design system rebuild", date: "2023" },
      ],
    },
  },
};

const editorIcons = [User, GraduationCap, Briefcase, FolderKanban, Wrench];

/** hero 右侧：工作台 + A4 纸面的产品示意 */
const WorkspacePreview = ({ language }: { language: Language }) => {
  const labels = copy[language].preview;
  const accentColor = getThemePreset("tech").values.accentColor;

  return (
    <div className="relative mx-auto w-full max-w-[520px] select-none" aria-hidden="true">
      <div className="absolute -left-10 -top-10 size-64 rounded-full bg-primary/15 blur-3xl" />
      <div className="absolute -bottom-12 -right-6 size-64 rounded-full bg-brand-to/10 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border bg-card shadow-brand">
        <div className="flex items-center gap-3 border-b bg-muted/60 px-4 py-2.5">
          <span className="flex gap-1.5">
            <span className="size-2 rounded-full bg-red-400/70" />
            <span className="size-2 rounded-full bg-amber-400/70" />
            <span className="size-2 rounded-full bg-emerald-400/70" />
          </span>
          <span className="mx-auto truncate rounded-md bg-background/80 px-3 py-0.5 text-[10px] text-muted-foreground">
            {labels.windowTitle}
          </span>
          <span className="flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-medium text-primary-foreground">
            <FileDown className="size-2.5" />
            {labels.export}
          </span>
        </div>

        <div className="grid grid-cols-[minmax(0,128px)_1fr] sm:grid-cols-[150px_1fr]">
          <div className="flex flex-col gap-1.5 border-r bg-muted/25 p-2.5">
            <span className="px-1 pb-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {labels.editor}
            </span>
            {labels.editorSections.map((section, index) => {
              const Icon = editorIcons[index] ?? User;
              const active = index === 0;
              return (
                <div
                  key={section}
                  className={cn(
                    "rounded-md border px-2 py-1.5",
                    active
                      ? "border-primary/30 bg-card shadow-sm ring-1 ring-primary/25"
                      : "border-transparent bg-card/70",
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="flex size-4 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
                      <Icon className="size-2.5" />
                    </span>
                    <span className="truncate text-[9px] font-medium">{section}</span>
                    <span
                      className={cn(
                        "ml-auto h-1 w-1 rounded-full",
                        active ? "bg-primary" : "bg-border",
                      )}
                    />
                  </div>
                  {active ? (
                    <div className="mt-1.5 grid grid-cols-2 gap-1">
                      <div className="h-3 rounded-sm border bg-muted/40" />
                      <div className="h-3 rounded-sm border bg-muted/40" />
                      <div className="col-span-2 h-3 rounded-sm border bg-muted/40" />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="relative bg-dots bg-muted/40 p-3.5 sm:p-4">
            <div className="mx-auto w-full max-w-[248px] rounded-[3px] bg-white px-4 py-4 shadow-[0_18px_44px_-18px_rgba(15,23,42,0.42)]">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[13px] font-bold leading-tight tracking-tight text-zinc-900">
                    {labels.name}
                  </div>
                  <div className="mt-0.5 text-[7px] text-zinc-500">{labels.role}</div>
                </div>
                <div className="flex size-8 items-center justify-center rounded-sm bg-zinc-100 text-[5px] text-zinc-400">
                  {labels.avatar}
                </div>
              </div>
              <div className="mt-2 space-y-0.5 text-[5px] leading-relaxed text-zinc-500">
                <p>{labels.contact}</p>
                <p>{labels.contactAlt}</p>
              </div>
              <div className="mt-2 space-y-0.5">
                <div className="h-[2px] w-full rounded-full bg-zinc-200" />
                <div className="h-[2px] w-11/12 rounded-full bg-zinc-200" />
              </div>
              {labels.blocks.map((block) => (
                <div key={block.section} className="mt-2.5">
                  <div className="flex items-center gap-1">
                    <span
                      className="h-2.5 w-[2px] rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />
                    <span className="text-[6px] font-semibold text-zinc-700">{block.section}</span>
                    <span
                      className="h-[1.5px] flex-1 rounded-full"
                      style={{ backgroundColor: accentColor, opacity: 0.16 }}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-[5.5px] font-semibold text-zinc-700">
                      {block.entry}
                    </span>
                    <span className="shrink-0 text-[5px] text-zinc-400">{block.date}</span>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <div className="h-[2px] w-full rounded-full bg-zinc-200" />
                    <div className="h-[2px] w-5/6 rounded-full bg-zinc-200" />
                    <div className="h-[2px] w-2/3 rounded-full bg-zinc-200" />
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full border bg-card/90 px-2 py-1 text-[8px] font-medium text-muted-foreground shadow-sm backdrop-blur">
              <MonitorPlay className="size-2.5 text-primary" />
              {labels.previewChip}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-4 left-4 flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-[11px] font-medium shadow-lg">
        <Lock className="size-3 text-primary" />
        {labels.localChip}
      </div>
    </div>
  );
};

export const HomePage = ({ language }: { language: Language }) => {
  const labels = copy[language];

  return (
    <main className="flex flex-1 flex-col">
      {/* hero：产品介绍 */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 bg-brand-glow" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(72%_64%_at_50%_0%,black,transparent)]"
          aria-hidden="true"
        />
        <div
          className="absolute -left-28 top-28 size-72 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -right-24 top-8 size-80 rounded-full bg-brand-to/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-24">
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card/80 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur">
              <Save className="size-3 text-primary" />
              {labels.badge}
            </span>

            <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              {labels.titleLead}
              <span className="mt-1 block text-brand-gradient">{labels.titleAccent}</span>
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" className="shadow-lg shadow-primary/25" asChild>
                <Link to="/resumes">
                  <Files className="size-4" />
                  {labels.openLibrary}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/resumes" state={{ create: true }}>
                  <Plus className="size-4" />
                  {labels.createResume}
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-muted-foreground">
              {labels.steps.map((step, index) => (
                <span key={step} className="flex items-center gap-2.5">
                  {index > 0 ? <ArrowRight className="size-3 text-border" /> : null}
                  <span className="flex items-center gap-1.5">
                    <span className="flex size-4 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                      {index + 1}
                    </span>
                    {step}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <WorkspacePreview language={language} />
        </div>
      </section>

      {/* 能力条 */}
      <div className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-4">
        <div className="grid overflow-hidden rounded-2xl border bg-border shadow-lg shadow-zinc-950/5 sm:grid-cols-2 lg:grid-cols-4">
          {labels.features.map((feature, index) => {
            const icons = [Files, Save, MonitorPlay, FileDown];
            const Icon = icons[index] ?? Files;
            return (
              <div key={feature.title} className="flex gap-3 bg-card p-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 隐私与备份 */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-20 pt-16 lg:pt-20">
        <div className="relative overflow-hidden rounded-3xl border bg-card px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <div
            className="absolute -right-20 -top-24 size-72 rounded-full bg-primary/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-brand-to/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="flex flex-col items-start gap-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-[11px] font-medium text-muted-foreground">
                <ShieldCheck className="size-3.5 text-primary" />
                {labels.privacyEyebrow}
              </span>
              <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {labels.privacyTitle}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                {labels.privacyDesc}
              </p>
              <ul className="mt-1 flex flex-col gap-2.5">
                {labels.privacyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check className="size-2.5" />
                    </span>
                    <span className="text-muted-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div className="rounded-2xl border bg-muted/40 p-5 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Lock className="size-3.5" />
                    resume library
                  </span>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {labels.privacyBadge}
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  {labels.privacyFiles.map((file, index) => (
                    <div
                      key={file}
                      className="flex items-center justify-between rounded-lg border bg-card px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <span className="flex size-5 items-center justify-center rounded bg-primary/10 text-primary">
                          <FileDown className="size-3" />
                        </span>
                        {file}
                      </span>
                      <span className="text-[10px] tabular-nums text-muted-foreground/60">
                        {(index + 1) * 3 + 1} KB
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 border-t pt-3 text-[10px] text-muted-foreground/70">
                  <ShieldCheck className="size-3 text-emerald-500" />
                  no server · no tracking · offline ready
                </div>
              </div>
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
              <Link to="/resumes">
                {labels.ctaPrimary}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t bg-card/60">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col items-start gap-3">
            <span className="flex items-center gap-2.5">
              <img className="size-8" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
              <span className="text-sm font-semibold tracking-wide">
                {language === "zh" ? "极简历" : "Minimal Resume"}
              </span>
            </span>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              {labels.footerTagline}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:items-end">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
              {labels.footerProduct}
            </span>
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:justify-end">
              <Link
                to="/resumes"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                {labels.footerLibrary}
              </Link>
              <Link
                to="/about"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                {labels.footerAbout}
              </Link>
            </nav>
          </div>
        </div>
        <div className="border-t">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[11px] text-muted-foreground">
            <span>
              © {new Date().getFullYear()} {labels.footerCopyright}
            </span>
            <span className="text-muted-foreground/60">
              {language === "zh" ? "为正式求职场景设计" : "Built for serious job applications"}
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
};
