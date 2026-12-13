import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Eye,
  FilePlus2,
  FileText,
  Loader2,
  Pencil,
  PenLine,
  Printer,
  Settings2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { EditorPane } from "../editor/EditorPane";
import { editorCopy } from "../editor/copy";
import { LayoutSettingsPanel } from "../editor/LayoutSettingsPanel";
import { toSafeFileName } from "../lib/fileName";
import { reorderSection } from "../lib/sectionConfigs";
import { getThemePreset } from "../lib/themePresets";
import { findResumeDocument } from "../state/resumeLibrary";
import { PreviewPane } from "../preview/PreviewPane";
import { ResumeStateProvider, useResumeState, type SaveStatus } from "../state/resumeState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { BrandMark, LanguageSwitch, ModeSwitch } from "@/components/shell-controls";
import { cn } from "@/lib/utils";
import type { Language, ManagedSectionId } from "../types";

const pageCopy = {
  zh: {
    back: "返回简历库",
    sample: "载入示例",
    clear: "清空内容",
    export: "导出 PDF",
    editorTab: "编辑",
    previewTab: "预览",
    mobileHint: "实时 A4 预览",
    rename: "重命名",
    renameTitle: "重命名简历",
    renameDesc: "名称用于在简历库中区分，也是导出 PDF 时的默认文件名，不会出现在简历内容里。",
    nameLabel: "简历名称",
    namePlaceholder: "例如：后端工程师 · 社招",
    save: "保存",
    saved: "已保存",
    saving: "保存中…",
    saveError: "保存失败",
    notFoundTitle: "简历不存在",
    notFoundDesc: "它可能已被删除。返回简历库看看其他简历。",
    notFoundBack: "返回简历库",
    clearConfirmTitle: "清空全部内容？",
    clearConfirmBody: "将恢复为空白简历（保留当前模板与版式设置），此操作不可撤销。",
    cancel: "取消",
    confirmClear: "确认清空",
    embeddedHint:
      "内嵌浏览器无法直接打印，已复制本页地址。请在 Edge / Chrome 中打开后点击“导出 PDF”。",
    embeddedHintFallback: "内嵌浏览器无法直接打印，请复制地址栏链接到 Edge / Chrome 打开后导出。",
    printTipTitle: "打印设置提醒",
    printTipTarget: "目标选择“另存为 PDF”",
    printTipMargins: "边距选择“无”（页面已内置 A4 版式边距）",
    printTipBackground: "若 PDF 缺少色块，展开“更多设置”勾选“背景图形”",
    printTipScale: "缩放保持“默认”，不要选“适合页面宽度”",
    continuePrint: "继续打印",
  },
  en: {
    back: "Back to Library",
    sample: "Load Sample",
    clear: "Clear",
    export: "Export PDF",
    editorTab: "Edit",
    previewTab: "Preview",
    mobileHint: "Live A4 preview",
    rename: "Rename",
    renameTitle: "Rename resume",
    renameDesc:
      "The name identifies the resume in your library and becomes the default PDF file name; it never appears in the resume content.",
    nameLabel: "Resume name",
    namePlaceholder: "e.g. Backend Engineer · Experienced",
    save: "Save",
    saved: "Saved",
    saving: "Saving…",
    saveError: "Save failed",
    notFoundTitle: "Resume not found",
    notFoundDesc: "It may have been deleted. Head back to your library to see the others.",
    notFoundBack: "Back to Library",
    clearConfirmTitle: "Clear all content?",
    clearConfirmBody:
      "This restores a blank resume (keeping the current template and layout settings) and cannot be undone.",
    cancel: "Cancel",
    confirmClear: "Clear",
    embeddedHint:
      "The embedded browser cannot print directly. The page link is copied — open it in Edge / Chrome and export there.",
    embeddedHintFallback:
      "The embedded browser cannot print directly. Copy the address into Edge / Chrome and export there.",
    printTipTitle: "Print settings reminder",
    printTipTarget: "Set the destination to “Save as PDF”",
    printTipMargins: "Set margins to “None” (A4 layout margins are built in)",
    printTipBackground:
      "If colors are missing in the PDF, expand “More settings” and enable “Background graphics”",
    printTipScale: "Keep scale “Default”; do not use “Fit to page width”",
    continuePrint: "Continue to Print",
  },
} satisfies Record<Language, Record<string, string>>;

// Electron 等内嵌 WebView 的 window.print() 走系统原生打印通路，
// 已知会输出空白页；导出必须引导到真实浏览器完成。
const isEmbeddedWebview = (): boolean =>
  typeof navigator !== "undefined" && /electron/i.test(navigator.userAgent);

const SaveStatusBadge = ({
  status,
  saved,
  saving,
  error,
  className,
}: {
  status: SaveStatus;
  saved: string;
  saving: string;
  error: string;
  className?: string;
}) => {
  if (status === "saving") {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground",
          className,
        )}
      >
        <Loader2 className="size-3 animate-spin" />
        {saving}
      </span>
    );
  }

  if (status === "error") {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center gap-1 text-[11px] font-medium text-destructive",
          className,
        )}
      >
        <AlertCircle className="size-3" />
        {error}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground",
        className,
      )}
    >
      <Check className="size-3 text-emerald-500" />
      {saved}
    </span>
  );
};

const MissingResume = ({ language }: { language: Language }) => {
  const copy = pageCopy[language];

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <FileText className="size-6" />
      </span>
      <div>
        <h1 className="text-xl font-semibold">{copy.notFoundTitle}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{copy.notFoundDesc}</p>
      </div>
      <Button asChild>
        <Link to="/resumes">
          <ArrowLeft className="size-4" />
          {copy.notFoundBack}
        </Link>
      </Button>
    </main>
  );
};

const WorkspaceContent = ({ language }: { language: Language }) => {
  const {
    resume,
    dispatch,
    loadSample,
    clearResume,
    sectionConfigs,
    setSectionConfigs,
    resumeName,
    renameResume,
    saveStatus,
  } = useResumeState();
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const editorSectionRefs = useRef<Partial<Record<ManagedSectionId, HTMLElement | null>>>({});
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [activeSectionId, setActiveSectionId] = useState<ManagedSectionId | null>("profile");
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("editor");
  const [isDesktop, setIsDesktop] = useState(
    () => window.matchMedia("(min-width: 1024px)").matches,
  );
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const copy = pageCopy[language];
  const editorLabels = editorCopy[language];

  const resetTheme = () => {
    dispatch({
      type: "apply-theme",
      theme: getThemePreset(resume.theme.themeId).values,
    });
  };

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = () => setIsDesktop(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const visiblePreviewSections = useMemo(
    () => sectionConfigs.filter((item) => item.visible),
    [sectionConfigs],
  );

  // 「另存为 PDF」的默认文件名取自 document.title
  const exportFileName = useMemo(
    () => toSafeFileName(resumeName, language === "zh" ? "简历" : "Resume"),
    [resumeName, language],
  );

  const activateSection = useCallback((sectionId: ManagedSectionId) => {
    const target = editorSectionRefs.current[sectionId];
    const container = editorContainerRef.current;
    // 展开一节会收起上一节，上方内容高度变化会让视口跳到内容尾部；
    // 记录标题点击前的视口位置，DOM 更新后按偏移补偿 scrollTop，保持标题原位
    const beforeTop = target?.getBoundingClientRect().top ?? null;

    flushSync(() => {
      setActiveSectionId((current) => (current === sectionId ? null : sectionId));
    });

    if (target && container && beforeTop !== null) {
      const delta = target.getBoundingClientRect().top - beforeTop;
      if (Math.abs(delta) > 1) {
        container.scrollTop += delta;
      }
    }
  }, []);

  const registerEditorSectionRef = useCallback(
    (sectionId: ManagedSectionId) => (element: HTMLElement | null) => {
      editorSectionRefs.current[sectionId] = element;
    },
    [],
  );

  const activateSectionFromPreview = useCallback((sectionId: ManagedSectionId) => {
    const isWide = window.matchMedia("(min-width: 1024px)").matches;

    // 先同步提交展开与面板切换，再基于更新后的布局滚动定位，避免按旧布局滚动到内容尾部
    flushSync(() => {
      setMobilePane("editor");
      setActiveSectionId(sectionId);
    });

    const scrollToSection = () => {
      const container = editorContainerRef.current;
      const target = editorSectionRefs.current[sectionId];
      if (!container || !target) {
        return;
      }

      const delta = target.getBoundingClientRect().top - container.getBoundingClientRect().top;
      container.scrollTo({
        top: Math.max(0, container.scrollTop + delta - 10),
        behavior: "smooth",
      });
    };

    if (isWide) {
      scrollToSection();
      return;
    }

    // 移动端刚从预览切回编辑，等待两帧让面板完成布局后再测量
    requestAnimationFrame(() => requestAnimationFrame(scrollToSection));
  }, []);

  const handleMoveSection = useCallback(
    (sectionId: ManagedSectionId, direction: "up" | "down") => {
      setSectionConfigs((current) => {
        const currentIndex = current.findIndex((item) => item.id === sectionId);
        const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

        if (currentIndex < 0 || targetIndex < 0 || targetIndex >= current.length) {
          return current;
        }

        const targetSectionId = current[targetIndex]?.id;
        if (!targetSectionId) {
          return current;
        }

        return reorderSection(current, sectionId, targetSectionId);
      });
    },
    [setSectionConfigs],
  );

  const handleToggleSectionVisibility = useCallback(
    (sectionId: ManagedSectionId) => {
      if (sectionId === "profile") {
        return;
      }

      setSectionConfigs((current) =>
        current.map((item) =>
          item.id === sectionId ? { ...item, visible: !item.visible } : item,
        ),
      );

      if (activeSectionId === sectionId) {
        const nextActive =
          sectionConfigs.find((item) => item.id !== sectionId && item.visible)?.id ?? "profile";
        setActiveSectionId(nextActive);
      }
    },
    [activeSectionId, sectionConfigs, setSectionConfigs],
  );

  const handleExportPdf = useCallback(async () => {
    if (!isEmbeddedWebview()) {
      // 先展示打印设置提醒（背景图形等），用户确认后再调起打印
      setPrintDialogOpen(true);
      return;
    }

    // 内嵌 WebView：复制地址并尝试唤起系统浏览器，打印必须在真实浏览器中完成
    let copied = false;
    try {
      await navigator.clipboard.writeText(window.location.href);
      copied = true;
    } catch {
      copied = false;
    }
    window.open(window.location.href, "_blank");
    toast(copied ? copy.embeddedHint : copy.embeddedHintFallback, { duration: 10000 });
  }, [copy.embeddedHint, copy.embeddedHintFallback]);

  const handleContinuePrint = useCallback(() => {
    setPrintDialogOpen(false);
    // 等弹窗关闭（含退出动画）后再调起打印，避免把弹窗打进 PDF
    window.setTimeout(() => {
      const previousTitle = document.title;
      const restoreTitle = () => {
        document.title = previousTitle;
        window.removeEventListener("afterprint", restoreTitle);
      };

      // 浏览器「另存为 PDF」默认以 document.title 作为文件名
      document.title = exportFileName;
      window.addEventListener("afterprint", restoreTitle);
      window.print();
    }, 250);
  }, [exportFileName]);

  const openRenameDialog = useCallback(() => {
    setRenameValue(resumeName);
    setRenameDialogOpen(true);
  }, [resumeName]);

  const handleRenameSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    renameResume(renameValue);
    setRenameDialogOpen(false);
  };

  const printTips = [
    copy.printTipTarget,
    copy.printTipMargins,
    copy.printTipBackground,
    copy.printTipScale,
  ];

  return (
    <main className="flex h-dvh flex-col overflow-hidden print:block print:h-auto print:overflow-visible">
      <header className="app-chrome relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/80 px-3 backdrop-blur-md sm:px-4 print:hidden">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <BrandMark language={language} />
          <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
          <Button variant="ghost" size="sm" className="px-2 text-muted-foreground sm:px-3" asChild>
            <Link to="/resumes" aria-label={copy.back} title={copy.back}>
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">{copy.back}</span>
            </Link>
          </Button>
          <Separator orientation="vertical" className="mx-1 hidden h-5 lg:block" />
          <div className="hidden min-w-0 items-center gap-1 lg:flex">
            <span className="max-w-48 truncate text-sm font-medium">{resumeName}</span>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={openRenameDialog}
              aria-label={copy.rename}
              title={copy.rename}
            >
              <Pencil className="size-3" />
            </Button>
            <SaveStatusBadge
              status={saveStatus}
              saved={copy.saved}
              saving={copy.saving}
              error={copy.saveError}
              className="ml-1"
            />
          </div>
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="px-2 text-muted-foreground sm:px-3"
                title={editorLabels.themeTitle}
                aria-label={editorLabels.themeTitle}
              >
                <Settings2 className="size-3.5" />
                <span className="hidden sm:inline">{editorLabels.themeTitle}</span>
                <ChevronDown className="size-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[min(400px,calc(100vw-2rem))] p-0">
              <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Settings2 className="size-3.5 text-primary" />
                    {editorLabels.themeTitle}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {editorLabels.themeSubtitle}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="h-7 shrink-0 px-2 text-xs text-muted-foreground hover:text-foreground"
                  title={editorLabels.resetThemeHint}
                  aria-label={editorLabels.resetThemeHint}
                  onClick={resetTheme}
                >
                  {editorLabels.resetTheme}
                </Button>
              </div>
              <div className="scrollbar-subtle max-h-[70vh] overflow-y-auto p-4">
                <LayoutSettingsPanel language={language} />
              </div>
            </PopoverContent>
          </Popover>
          <Button
            variant="ghost"
            size="sm"
            className="px-2 text-muted-foreground sm:px-3"
            onClick={loadSample}
            aria-label={copy.sample}
            title={copy.sample}
          >
            <FilePlus2 className="size-3.5 sm:hidden" />
            <span className="hidden sm:inline">{copy.sample}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="px-2 text-muted-foreground hover:text-destructive sm:px-3"
            onClick={() => setClearDialogOpen(true)}
            aria-label={copy.clear}
            title={copy.clear}
          >
            <Trash2 className="size-3.5 sm:hidden" />
            <span className="hidden sm:inline">{copy.clear}</span>
          </Button>
          <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitch />
            <ModeSwitch />
            <Separator orientation="vertical" className="mx-1 h-5" />
          </div>
          <Button size="sm" onClick={handleExportPdf} className="ml-1 shadow-sm shadow-primary/25">
            <Printer className="size-3.5" />
            <span className="hidden sm:inline">{copy.export}</span>
            <span className="sm:hidden">PDF</span>
          </Button>
        </div>
      </header>

      {/* 移动端：编辑 / 预览单面板切换；同时显示名称与保存状态 */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b bg-muted/40 px-3 py-2 lg:hidden print:hidden">
        <div
          className="flex rounded-lg border bg-background p-0.5 shadow-xs"
          role="tablist"
          aria-label={copy.mobileHint}
        >
          {[
            { id: "editor" as const, label: copy.editorTab, icon: PenLine },
            { id: "preview" as const, label: copy.previewTab, icon: Eye },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mobilePane === item.id}
              onClick={() => setMobilePane(item.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                mobilePane === item.id
                  ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <item.icon className="size-3.5" />
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <SaveStatusBadge
            status={saveStatus}
            saved={copy.saved}
            saving={copy.saving}
            error={copy.saveError}
          />
          <span className="truncate text-[11px] font-medium text-muted-foreground">
            {resumeName}
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 print:block">
        <div
          className={cn(
            "min-h-0 w-full lg:flex lg:w-auto lg:shrink-0 print:block",
            mobilePane === "editor" ? "flex" : "hidden lg:flex",
          )}
        >
          <EditorPane
            language={language}
            resume={resume}
            editorContainerRef={editorContainerRef}
            registerEditorSectionRef={registerEditorSectionRef}
            sectionConfigs={sectionConfigs}
            activeSectionId={activeSectionId}
            onSectionInteract={activateSection}
            onMoveSection={handleMoveSection}
            onToggleSectionVisibility={handleToggleSectionVisibility}
          />
        </div>
        <div
          className={cn(
            "min-h-0 min-w-0 flex-1 print:block",
            mobilePane === "preview" ? "flex" : "hidden lg:flex",
          )}
        >
          <PreviewPane
            language={language}
            resume={resume}
            previewContainerRef={previewContainerRef}
            orderedSections={visiblePreviewSections}
            onSectionInteract={activateSectionFromPreview}
            isActive={isDesktop || mobilePane === "preview"}
          />
        </div>
      </div>

      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{copy.renameTitle}</DialogTitle>
            <DialogDescription>{copy.renameDesc}</DialogDescription>
          </DialogHeader>
          <form className="flex flex-col gap-4" onSubmit={handleRenameSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="resume-name">{copy.nameLabel}</Label>
              <Input
                id="resume-name"
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
                placeholder={copy.namePlaceholder}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenameDialogOpen(false)}>
                {copy.cancel}
              </Button>
              <Button type="submit">{copy.save}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={printDialogOpen} onOpenChange={setPrintDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{copy.printTipTitle}</DialogTitle>
            <DialogDescription>{copy.printTipTarget}</DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
            {printTips.slice(1).map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="text-border">·</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPrintDialogOpen(false)}>
              {copy.cancel}
            </Button>
            <Button onClick={handleContinuePrint}>{copy.continuePrint}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{copy.clearConfirmTitle}</DialogTitle>
            <DialogDescription>{copy.clearConfirmBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearDialogOpen(false)}>
              {copy.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                clearResume();
                setClearDialogOpen(false);
              }}
            >
              {copy.confirmClear}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export const WorkspacePage = ({ language }: { language: Language }) => {
  const { resumeId } = useParams<{ resumeId: string }>();
  const resumeDocument = useMemo(
    () => (resumeId ? findResumeDocument(resumeId, language) : null),
    [resumeId, language],
  );

  if (!resumeDocument) {
    return <MissingResume language={language} />;
  }

  return (
    <ResumeStateProvider
      key={resumeDocument.id}
      resumeId={resumeDocument.id}
      language={language}
      initialDocument={resumeDocument}
    >
      <WorkspaceContent language={language} />
    </ResumeStateProvider>
  );
};
