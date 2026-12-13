import { useEffect, useState, type FormEvent } from "react";
import { Check, FilePlus2, Sparkles } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { themePresets } from "../lib/themePresets";
import type { Language, ResumeThemeId } from "../types";

export type ResumeStartMode = "blank" | "sample";

export interface NewResumeValues {
  name: string;
  start: ResumeStartMode;
  themeId: ResumeThemeId;
}

const copy = {
  zh: {
    title: "新建简历",
    desc: "设置名称、起始内容和风格，创建后都可以随时修改。",
    nameLabel: "简历名称",
    namePlaceholder: "例如：后端工程师 · 社招",
    defaultName: "未命名简历",
    startLabel: "起始内容",
    blank: "空白简历",
    blankDesc: "从零开始填写",
    sample: "示例内容",
    sampleDesc: "先看看完整效果",
    styleLabel: "风格",
    cancel: "取消",
    create: "创建并编辑",
  },
  en: {
    title: "New Resume",
    desc: "Set a name, starting content, and style — all editable later.",
    nameLabel: "Resume name",
    namePlaceholder: "e.g. Backend Engineer · Experienced",
    defaultName: "Untitled Resume",
    startLabel: "Starting content",
    blank: "Blank resume",
    blankDesc: "Start from scratch",
    sample: "Sample content",
    sampleDesc: "Explore a full example",
    styleLabel: "Style",
    cancel: "Cancel",
    create: "Create & Edit",
  },
} satisfies Record<Language, Record<string, string>>;

interface NewResumeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: Language;
  onCreate: (values: NewResumeValues) => void;
}

export const NewResumeDialog = ({
  open,
  onOpenChange,
  language,
  onCreate,
}: NewResumeDialogProps) => {
  const labels = copy[language];
  const [name, setName] = useState(labels.defaultName);
  const [start, setStart] = useState<ResumeStartMode>("blank");
  const [themeId, setThemeId] = useState<ResumeThemeId>("classic");

  useEffect(() => {
    if (!open) {
      return;
    }
    setName(labels.defaultName);
    setStart("blank");
    setThemeId("classic");
  }, [open, labels.defaultName]);

  const startOptions = [
    {
      id: "blank" as const,
      icon: FilePlus2,
      title: labels.blank,
      desc: labels.blankDesc,
    },
    {
      id: "sample" as const,
      icon: Sparkles,
      title: labels.sample,
      desc: labels.sampleDesc,
    },
  ];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onCreate({
      name: name.trim() || labels.defaultName,
      start,
      themeId,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="scrollbar-subtle max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.desc}</DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-resume-name">{labels.nameLabel}</Label>
            <Input
              id="new-resume-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={labels.namePlaceholder}
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">{labels.startLabel}</span>
            <div className="grid grid-cols-2 gap-2">
              {startOptions.map((option) => {
                const Icon = option.icon;
                const selected = start === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setStart(option.id)}
                    className={cn(
                      "flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors",
                      selected
                        ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20"
                        : "hover:bg-muted/50",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-md",
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="text-xs font-medium">{option.title}</span>
                    <span className="text-[11px] leading-relaxed text-muted-foreground">
                      {option.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">{labels.styleLabel}</span>
            <div className="grid grid-cols-3 gap-2">
              {themePresets.map((preset) => {
                const selected = themeId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setThemeId(preset.id)}
                    className={cn(
                      "relative flex flex-col gap-2 rounded-lg border p-2.5 text-left transition-colors",
                      selected
                        ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20"
                        : "hover:bg-muted/50",
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: preset.values.accentColor }}
                      />
                      <span className="truncate text-[11px] font-medium">
                        {preset.name[language]}
                      </span>
                    </span>
                    <span className="flex gap-0.5">
                      <span
                        className="h-1 flex-1 rounded-full"
                        style={{ backgroundColor: preset.values.accentColor }}
                      />
                      <span className="h-1 w-3 rounded-full bg-border" />
                    </span>
                    {selected ? (
                      <span className="absolute right-1.5 top-1.5 flex size-3.5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-2" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {labels.cancel}
            </Button>
            <Button type="submit">{labels.create}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
