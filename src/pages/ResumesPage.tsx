import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Copy,
  Download,
  FileText,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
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
import { NewResumeDialog, type NewResumeValues } from "@/components/new-resume-dialog";
import { ResumeThumbnail } from "@/components/resume-thumbnail";
import { formatRelativeTime } from "../lib/formatTime";
import { createSampleResume } from "../lib/sampleResume";
import { getThemePreset } from "../lib/themePresets";
import { createBlankResume } from "../state/resumeData";
import {
  addResumeDocument,
  consumeStorageCleanup,
  deleteResumeDocument,
  downloadLibraryBackup,
  duplicateResumeDocument,
  importLibraryBackup,
  readLibrary,
  renameResumeDocument,
  type ResumeLibraryStore,
} from "../state/resumeLibrary";
import type { Language, ResumeDocument } from "../types";

interface LibraryCopy {
  eyebrow: string;
  title: string;
  count: (count: number) => string;
  note: string;
  newResume: string;
  lastEdited: string;
  noTarget: string;
  rename: string;
  duplicate: string;
  deleteResume: string;
  renameTitle: string;
  renameDesc: string;
  nameLabel: string;
  namePlaceholder: string;
  save: string;
  cancel: string;
  deleteTitle: string;
  deleteDesc: (name: string) => string;
  confirmDelete: string;
  emptyTitle: string;
  emptyDesc: string;
  importBackup: string;
  exportBackup: string;
  importSuccess: (count: number) => string;
  importError: string;
  exportSuccess: string;
  exportError: string;
  exportEmpty: string;
  duplicateSuccess: string;
  duplicateError: string;
  deleteSuccess: string;
  deleteError: string;
  renameError: string;
  createError: string;
  storageCleanup: string;
}

const copy: Record<Language, LibraryCopy> = {
  zh: {
    eyebrow: "简历库",
    title: "我的简历",
    count: (count) => `${count} 份`,
    note: "自动保存在本地浏览器 · 支持整库备份",
    newResume: "新建简历",
    lastEdited: "上次编辑",
    noTarget: "未填写求职方向",
    rename: "重命名",
    duplicate: "复制",
    deleteResume: "删除",
    renameTitle: "重命名简历",
    renameDesc: "名称只用于在简历库中区分，不会出现在 PDF 里。",
    nameLabel: "简历名称",
    namePlaceholder: "例如：后端工程师 · 社招",
    save: "保存",
    cancel: "取消",
    deleteTitle: "删除这份简历？",
    deleteDesc: (name) => `将永久删除「${name}」，此操作不可撤销。`,
    confirmDelete: "确认删除",
    emptyTitle: "还没有简历",
    emptyDesc: "新建一份，或从示例内容开始。",
    importBackup: "导入备份",
    exportBackup: "导出备份",
    importSuccess: (count) => `已导入 ${count} 份简历`,
    importError: "导入失败，请选择有效的备份文件。",
    exportSuccess: "备份已导出",
    exportError: "导出失败，请重试。",
    exportEmpty: "还没有可导出的简历。",
    duplicateSuccess: "已创建副本",
    duplicateError: "复制失败，请重试。",
    deleteSuccess: "简历已删除",
    deleteError: "删除失败，请重试。",
    renameError: "重命名失败，请重试。",
    createError: "创建失败，请重试。",
    storageCleanup:
      "浏览器存储空间不足，已移除超大头像以释放空间。请重新上传头像，上传时会自动压缩。",
  },
  en: {
    eyebrow: "Resume library",
    title: "My Resumes",
    count: (count) => `${count} ${count === 1 ? "resume" : "resumes"}`,
    note: "Auto-saved in this browser · Full-library backup",
    newResume: "New Resume",
    lastEdited: "Last edited",
    noTarget: "No target role yet",
    rename: "Rename",
    duplicate: "Duplicate",
    deleteResume: "Delete",
    renameTitle: "Rename resume",
    renameDesc: "The name only distinguishes resumes in your library and never appears in the PDF.",
    nameLabel: "Resume name",
    namePlaceholder: "e.g. Backend Engineer · Experienced",
    save: "Save",
    cancel: "Cancel",
    deleteTitle: "Delete this resume?",
    deleteDesc: (name) => `“${name}” will be permanently deleted. This cannot be undone.`,
    confirmDelete: "Delete",
    emptyTitle: "No resumes yet",
    emptyDesc: "Create one, or start from sample content.",
    importBackup: "Import backup",
    exportBackup: "Export backup",
    importSuccess: (count) => `Imported ${count} ${count === 1 ? "resume" : "resumes"}`,
    importError: "Import failed. Choose a valid backup file.",
    exportSuccess: "Backup exported",
    exportError: "Export failed. Please try again.",
    exportEmpty: "There are no resumes to export yet.",
    duplicateSuccess: "Copy created",
    duplicateError: "Could not duplicate. Please try again.",
    deleteSuccess: "Resume deleted",
    deleteError: "Could not delete. Please try again.",
    renameError: "Could not rename. Please try again.",
    createError: "Could not create the resume. Please try again.",
    storageCleanup:
      "Browser storage was full. An oversized avatar was removed to free space. Please upload it again; uploads are compressed automatically.",
  },
};

const ResumeCard = ({
  document,
  language,
  labels,
  isLast,
  onRename,
  onDuplicate,
  onDelete,
}: {
  document: ResumeDocument;
  language: Language;
  labels: LibraryCopy;
  isLast: boolean;
  onRename: (document: ResumeDocument) => void;
  onDuplicate: (document: ResumeDocument) => void;
  onDelete: (document: ResumeDocument) => void;
}) => {
  const styleName = getThemePreset(document.data.theme.themeId).name[language];
  const target =
    document.data.profile.title.trim() ||
    document.data.profile.jobIntent.trim() ||
    labels.noTarget;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card p-2.5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/10">
      <Link
        to={`/workspace/${document.id}`}
        className="block overflow-hidden rounded-xl bg-gradient-to-b from-muted/80 to-muted/30 p-4"
      >
        <ResumeThumbnail
          data={document.data}
          language={language}
          className="transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 items-start gap-2 px-2 pb-1 pt-3">
        <Link to={`/workspace/${document.id}`} className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-sm font-semibold">{document.name}</span>
            {isLast ? (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                {labels.lastEdited}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{target}</p>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
            <span className="truncate">{styleName}</span>
            <span>·</span>
            <span className="shrink-0">{formatRelativeTime(document.updatedAt, language)}</span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onRename(document)}
            aria-label={labels.rename}
            title={labels.rename}
          >
            <Pencil className="size-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onDuplicate(document)}
            aria-label={labels.duplicate}
            title={labels.duplicate}
          >
            <Copy className="size-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="hover:text-destructive"
            onClick={() => onDelete(document)}
            aria-label={labels.deleteResume}
            title={labels.deleteResume}
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export const ResumesPage = ({ language }: { language: Language }) => {
  const labels = copy[language];
  const location = useLocation();
  const navigate = useNavigate();
  const [library, setLibrary] = useState<ResumeLibraryStore>(() => readLibrary(language));
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<ResumeDocument | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ResumeDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if ((location.state as { create?: boolean } | null)?.create) {
      setNewDialogOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const sortedDocuments = useMemo(
    () => [...library.documents].sort((a, b) => b.updatedAt - a.updatedAt),
    [library.documents],
  );

  const lastDocument = useMemo(() => {
    if (!sortedDocuments.length) {
      return null;
    }
    return (
      sortedDocuments.find((document) => document.id === library.lastOpenedId) ??
      sortedDocuments[0]
    );
  }, [library.lastOpenedId, sortedDocuments]);

  const notifyStorageCleanup = () => {
    if (consumeStorageCleanup()) {
      toast.warning(labels.storageCleanup);
    }
  };

  const handleCreate = (values: NewResumeValues) => {
    const theme = getThemePreset(values.themeId).values;
    const data =
      values.start === "sample"
        ? { ...createSampleResume(language), theme }
        : createBlankResume(language, theme);

    try {
      const { store, document: created } = addResumeDocument(
        { name: values.name, data },
        language,
      );
      setLibrary(store);
      setNewDialogOpen(false);
      notifyStorageCleanup();
      navigate(`/workspace/${created.id}`);
    } catch {
      toast.error(labels.createError);
    }
  };

  const openRenameDialog = (target: ResumeDocument) => {
    setRenameTarget(target);
    setRenameValue(target.name);
  };

  const handleRenameSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!renameTarget) {
      return;
    }
    try {
      setLibrary(renameResumeDocument(renameTarget.id, renameValue, language));
      notifyStorageCleanup();
      setRenameTarget(null);
    } catch {
      toast.error(labels.renameError);
    }
  };

  const handleDuplicate = (target: ResumeDocument) => {
    try {
      const { store } = duplicateResumeDocument(target.id, language);
      setLibrary(store);
      notifyStorageCleanup();
      toast.success(labels.duplicateSuccess);
    } catch {
      toast.error(labels.duplicateError);
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }
    try {
      setLibrary(deleteResumeDocument(deleteTarget.id, language));
      notifyStorageCleanup();
      toast.success(labels.deleteSuccess);
    } catch {
      toast.error(labels.deleteError);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleExportBackup = () => {
    if (!library.documents.length) {
      toast.error(labels.exportEmpty);
      return;
    }
    try {
      downloadLibraryBackup(library);
      toast.success(labels.exportSuccess);
    } catch {
      toast.error(labels.exportError);
    }
  };

  const handleImportBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    try {
      const { store, imported } = await importLibraryBackup(file, language);
      setLibrary(store);
      notifyStorageCleanup();
      toast.success(labels.importSuccess(imported));
    } catch {
      toast.error(labels.importError);
    }
  };

  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              {labels.eyebrow}
            </span>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{labels.title}</h1>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {labels.count(library.documents.length)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportBackup}
            />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="size-3.5" />
              {labels.importBackup}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportBackup}
              disabled={!library.documents.length}
            >
              <Download className="size-3.5" />
              {labels.exportBackup}
            </Button>
            <Button size="sm" onClick={() => setNewDialogOpen(true)}>
              <Plus className="size-3.5" />
              {labels.newResume}
            </Button>
          </div>
        </div>

        {sortedDocuments.length ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sortedDocuments.map((document) => (
              <ResumeCard
                key={document.id}
                document={document}
                language={language}
                labels={labels}
                isLast={document.id === lastDocument?.id}
                onRename={openRenameDialog}
                onDuplicate={handleDuplicate}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <FileText className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">{labels.emptyTitle}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{labels.emptyDesc}</p>
            </div>
            <Button size="sm" onClick={() => setNewDialogOpen(true)}>
              <Plus className="size-3.5" />
              {labels.newResume}
            </Button>
          </div>
        )}

        <p className="mt-auto flex items-center justify-center gap-1.5 pt-12 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3 text-emerald-500" />
          {labels.note}
        </p>
      </div>

      <NewResumeDialog
        open={newDialogOpen}
        onOpenChange={setNewDialogOpen}
        language={language}
        onCreate={handleCreate}
      />

      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRenameTarget(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{labels.renameTitle}</DialogTitle>
            <DialogDescription>{labels.renameDesc}</DialogDescription>
          </DialogHeader>
          <form className="flex flex-col gap-4" onSubmit={handleRenameSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="rename-resume">{labels.nameLabel}</Label>
              <Input
                id="rename-resume"
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
                placeholder={labels.namePlaceholder}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenameTarget(null)}>
                {labels.cancel}
              </Button>
              <Button type="submit">{labels.save}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{labels.deleteTitle}</DialogTitle>
            <DialogDescription>
              {deleteTarget ? labels.deleteDesc(deleteTarget.name) : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              {labels.cancel}
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete}>
              {labels.confirmDelete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};
