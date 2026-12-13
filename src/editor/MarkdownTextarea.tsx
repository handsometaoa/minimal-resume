import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Bold,
  Eraser,
  Eye,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Pencil,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { renderMarkdown } from "../lib/renderMarkdown";
import { editorCopy } from "./copy";
import type { Language } from "../types";

interface MarkdownTextareaProps {
  value: string;
  onValueChange: (value: string) => void;
  language: Language;
  rows?: number;
  placeholder?: string;
  className?: string;
}

const ORDERED_LINE_RE = /^\s*\d+\.\s+/;
const LIST_LINE_RE = /^\s*(?:[-*]|\d+\.)\s+/;

/** 去掉行内 Markdown 标记，保留原有空白 */
const stripInlineFormatting = (text: string): string =>
  text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/`([^`]+)`/g, "$1");

/** 清除整段文本的 Markdown 格式，包括标题、列表、引用与行内标记 */
const stripAllFormatting = (text: string): string =>
  text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => {
      let next = line
        .replace(/^\s{0,3}#{1,6}\s+/, "")
        .replace(/^\s{0,3}>\s?/, "")
        .replace(/^\s*(?:[-*+]|\d+\.)\s+/, "")
        .replace(/^\s*\[[ xX]\]\s+/, "");
      if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(next)) {
        next = "";
      }
      return stripInlineFormatting(next).trim();
    })
    .join("\n");

const ToolbarButton = ({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <Button
    type="button"
    variant="ghost"
    size="icon-xs"
    title={label}
    aria-label={label}
    disabled={disabled}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
  >
    {children}
  </Button>
);

export const MarkdownTextarea = ({
  value,
  onValueChange,
  language,
  rows = 5,
  placeholder,
  className,
}: MarkdownTextareaProps) => {
  const labels = editorCopy[language];
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const linkRangeRef = useRef({ start: 0, end: 0 });

  const restoreSelection = (start: number, end: number) => {
    requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      if (!textarea) {
        return;
      }
      textarea.focus();
      textarea.setSelectionRange(start, end);
    });
  };

  const getLineBounds = (textarea: HTMLTextAreaElement) => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
    const nextBreak = value.indexOf("\n", end);
    const blockEnd = nextBreak === -1 ? value.length : nextBreak;
    return { start, end, lineStart, blockEnd };
  };

  const toggleWrap = (marker: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end);

    if (
      selected.length >= marker.length * 2 &&
      selected.startsWith(marker) &&
      selected.endsWith(marker)
    ) {
      const inner = selected.slice(marker.length, selected.length - marker.length);
      const nextValue = value.slice(0, start) + inner + value.slice(end);
      onValueChange(nextValue);
      restoreSelection(start, start + inner.length);
      return;
    }

    const before = value.slice(Math.max(0, start - marker.length), start);
    const after = value.slice(end, end + marker.length);
    if (before === marker && after === marker) {
      const nextValue =
        value.slice(0, start - marker.length) + selected + value.slice(end + marker.length);
      onValueChange(nextValue);
      restoreSelection(start - marker.length, end - marker.length);
      return;
    }

    if (!selected) {
      const inserted = `${marker}${marker}`;
      const nextValue = value.slice(0, start) + inserted + value.slice(end);
      onValueChange(nextValue);
      restoreSelection(start + marker.length, start + marker.length);
      return;
    }

    const nextValue = value.slice(0, start) + marker + selected + marker + value.slice(end);
    onValueChange(nextValue);
    restoreSelection(start + marker.length, end + marker.length);
  };

  const prefixLines = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const { lineStart, blockEnd } = getLineBounds(textarea);
    const block = value.slice(lineStart, blockEnd);
    const lines = block.split("\n");
    const allPrefixed = lines.every((line) => line.startsWith(prefix));
    const nextBlock = allPrefixed
      ? lines.map((line) => line.slice(prefix.length)).join("\n")
      : lines.map((line) => `${prefix}${line}`).join("\n");
    const nextValue = value.slice(0, lineStart) + nextBlock + value.slice(blockEnd);
    onValueChange(nextValue);
    restoreSelection(lineStart, lineStart + nextBlock.length);
  };

  /** 按缩进层级重新编号有序列表，让编辑区数字与预览的 ol 序号一致 */
  const renumberOrderedLines = (lines: string[]): string[] => {
    const counters = new Map<string, number>();
    return lines.map((line) => {
      // 空行、标题、段落等非列表内容会中断当前列表，预览会从 1 重新开始
      if (!line.trim() || !LIST_LINE_RE.test(line)) {
        counters.clear();
        return line;
      }
      if (!ORDERED_LINE_RE.test(line)) {
        return line;
      }
      const indent = line.match(/^\s*/)?.[0] ?? "";
      Array.from(counters.keys()).forEach((key) => {
        if (key.length > indent.length) {
          counters.delete(key);
        }
      });
      const next = (counters.get(indent) ?? 0) + 1;
      counters.set(indent, next);
      return line.replace(/^(\s*)\d+\.\s+/, `$1${next}. `);
    });
  };

  /** 提交修改后统一重排整个文档的有序列表，保证同级序号连续 */
  const commitWithRenumber = (nextValue: string, lineStart: number, blockLineCount: number) => {
    const startLineIndex = value.slice(0, lineStart).split("\n").length - 1;
    const normalizedLines = renumberOrderedLines(nextValue.split("\n"));
    const normalizedValue = normalizedLines.join("\n");
    const normalizedStart =
      normalizedLines.slice(0, startLineIndex).join("\n").length + (startLineIndex > 0 ? 1 : 0);
    const normalizedBlock = normalizedLines
      .slice(startLineIndex, startLineIndex + blockLineCount)
      .join("\n");
    onValueChange(normalizedValue);
    restoreSelection(normalizedStart, normalizedStart + normalizedBlock.length);
  };

  /** 输入时同步重排序号，并在改写前缀后保持光标位置 */
  const normalizeValue = (raw: string, start: number, end: number) => {
    const lines = raw.split("\n");
    const normalizedLines = renumberOrderedLines(lines);
    if (normalizedLines.every((line, index) => line === lines[index])) {
      onValueChange(raw);
      return;
    }

    const normalized = normalizedLines.join("\n");
    const mapPosition = (position: number) => {
      const lineIndex = raw.slice(0, position).split("\n").length - 1;
      const lineStart = position === 0 ? 0 : raw.lastIndexOf("\n", position - 1) + 1;
      const column = position - lineStart;
      const rawLine = lines[lineIndex] ?? "";
      const nextLine = normalizedLines[lineIndex] ?? "";
      const rawPrefix = rawLine.match(ORDERED_LINE_RE)?.[0].length ?? 0;
      const nextPrefix = nextLine.match(ORDERED_LINE_RE)?.[0].length ?? 0;
      const nextLineStart =
        normalizedLines.slice(0, lineIndex).join("\n").length + (lineIndex > 0 ? 1 : 0);
      if (column === 0) {
        return nextLineStart;
      }
      return nextLineStart + Math.min(Math.max(0, column + nextPrefix - rawPrefix), nextLine.length);
    };

    const nextStart = mapPosition(start);
    const nextEnd = mapPosition(end);
    onValueChange(normalized);
    restoreSelection(nextStart, nextEnd);
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = event.currentTarget;
    // 输入法组合期间不要改写内容，避免打断中文输入
    if (event.nativeEvent instanceof InputEvent && event.nativeEvent.isComposing) {
      onValueChange(textarea.value);
      return;
    }
    normalizeValue(textarea.value, textarea.selectionStart, textarea.selectionEnd);
  };

  const toggleList = (ordered: boolean) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const { lineStart, blockEnd } = getLineBounds(textarea);
    const block = value.slice(lineStart, blockEnd);
    const lines = block.split("\n");
    const orderedPattern = /^\s*\d+\.\s+/;
    const bulletPattern = /^\s*[-*]\s+/;
    const targetPattern = ordered ? orderedPattern : bulletPattern;
    const allTarget = lines.every((line) => !line.trim() || targetPattern.test(line));

    const nextLines = lines.map((line) => {
      if (!line.trim()) {
        return line;
      }
      const indent = line.match(/^\s*/)?.[0] ?? "";
      const content = line.replace(orderedPattern, "").replace(bulletPattern, "").trimStart();
      if (allTarget) {
        return `${indent}${content}`;
      }
      if (ordered) {
        return `${indent}1. ${content}`;
      }
      return `${indent}- ${content}`;
    });

    const nextBlock = nextLines.join("\n");
    const nextValue = value.slice(0, lineStart) + nextBlock + value.slice(blockEnd);
    commitWithRenumber(nextValue, lineStart, lines.length);
  };

  const indentLines = (delta: number) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const { lineStart, blockEnd } = getLineBounds(textarea);
    const block = value.slice(lineStart, blockEnd);
    const lines = block.split("\n");
    const nextLines = lines.map((line) => {
      if (!line.trim()) {
        return line;
      }
      if (delta > 0) {
        return `  ${line}`;
      }
      if (line.startsWith("  ")) {
        return line.slice(2);
      }
      return line.replace(/^ {1,2}/, "");
    });
    const nextBlock = nextLines.join("\n");
    const nextValue = value.slice(0, lineStart) + nextBlock + value.slice(blockEnd);
    commitWithRenumber(nextValue, lineStart, lines.length);
  };

  const clearFormatting = () => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    if (start === end) {
      const cleaned = stripAllFormatting(value);
      if (cleaned === value) {
        return;
      }
      onValueChange(cleaned);
      const nextCursor = Math.min(start, cleaned.length);
      restoreSelection(nextCursor, nextCursor);
      return;
    }
    const selected = value.slice(start, end);
    const cleaned = stripInlineFormatting(selected);
    const nextValue = value.slice(0, start) + cleaned + value.slice(end);
    onValueChange(nextValue);
    restoreSelection(start, start + cleaned.length);
  };

  const openLinkDialog = () => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    linkRangeRef.current = { start, end };
    const selected = value.slice(start, end);
    const isUrl = /^https?:\/\//i.test(selected);
    setLinkText(isUrl ? "" : selected);
    setLinkUrl(isUrl ? selected : "");
    setLinkOpen(true);
  };

  const handleLinkSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = linkUrl.trim();
    if (!url) {
      return;
    }
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const label = linkText.trim() || normalized;
    const { start, end } = linkRangeRef.current;
    const inserted = `[${label}](${normalized})`;
    const nextValue = value.slice(0, start) + inserted + value.slice(end);
    onValueChange(nextValue);
    setLinkOpen(false);
    restoreSelection(start + inserted.length, start + inserted.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Tab") {
      const textarea = event.currentTarget;
      const start = textarea.selectionStart;
      const lineStart = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = value.indexOf("\n", lineStart);
      const line = value.slice(lineStart, lineEnd === -1 ? value.length : lineEnd);
      const isListLine = /^\s*(?:[-*]|\d+\.)\s+/.test(line) || /^\s{2,}\S/.test(line);
      if (!isListLine) {
        return;
      }
      event.preventDefault();
      indentLines(event.shiftKey ? -2 : 2);
      return;
    }

    if (!(event.metaKey || event.ctrlKey)) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      toggleWrap("**");
    } else if (key === "i") {
      event.preventDefault();
      toggleWrap("*");
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 dark:bg-input/30",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-1 border-b bg-muted/40 px-1 py-0.5">
        <div className="flex items-center gap-0.5">
          <ToolbarButton label={labels.markdownBold} disabled={preview} onClick={() => toggleWrap("**")}>
            <Bold className="size-3" />
          </ToolbarButton>
          <ToolbarButton label={labels.markdownItalic} disabled={preview} onClick={() => toggleWrap("*")}>
            <Italic className="size-3" />
          </ToolbarButton>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-6 px-1.5 text-[11px] font-semibold"
            title={labels.markdownHeading}
            aria-label={labels.markdownHeading}
            disabled={preview}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => prefixLines("### ")}
          >
            H3
          </Button>
          <ToolbarButton
            label={labels.markdownList}
            disabled={preview}
            onClick={() => toggleList(false)}
          >
            <List className="size-3" />
          </ToolbarButton>
          <ToolbarButton
            label={labels.markdownOrderedList}
            disabled={preview}
            onClick={() => toggleList(true)}
          >
            <ListOrdered className="size-3" />
          </ToolbarButton>
          <ToolbarButton
            label={labels.markdownOutdent}
            disabled={preview}
            onClick={() => indentLines(-2)}
          >
            <IndentDecrease className="size-3" />
          </ToolbarButton>
          <ToolbarButton
            label={labels.markdownIndent}
            disabled={preview}
            onClick={() => indentLines(2)}
          >
            <IndentIncrease className="size-3" />
          </ToolbarButton>
          <ToolbarButton label={labels.markdownLink} disabled={preview} onClick={openLinkDialog}>
            <LinkIcon className="size-3" />
          </ToolbarButton>
          <ToolbarButton label={labels.markdownClear} disabled={preview} onClick={clearFormatting}>
            <Eraser className="size-3" />
          </ToolbarButton>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-6 gap-1 px-1.5 text-[11px]"
          aria-pressed={preview}
          title={preview ? labels.markdownEdit : labels.markdownPreview}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setPreview((current) => !current)}
        >
          {preview ? <Pencil className="size-3" /> : <Eye className="size-3" />}
          {preview ? labels.markdownEdit : labels.markdownPreview}
        </Button>
      </div>

      {preview ? (
        <div className="scrollbar-subtle max-h-64 min-h-16 overflow-y-auto px-3 py-2.5">
          {value.trim() ? (
            <div className="flex flex-col gap-1.5 text-sm leading-relaxed text-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[11px] [&_h3]:text-base [&_h3]:font-semibold [&_h4]:text-sm [&_h4]:font-semibold [&_h5]:text-sm [&_h5]:font-semibold [&_li+li]:mt-1 [&_li>ol]:mt-1 [&_li>ul]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-5">
              {renderMarkdown(value)}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{labels.markdownEmpty}</p>
          )}
        </div>
      ) : (
        <Textarea
          ref={textareaRef}
          rows={rows}
          value={value}
          onChange={handleChange}
          onCompositionEnd={(event) => {
            const textarea = event.currentTarget;
            normalizeValue(textarea.value, textarea.selectionStart, textarea.selectionEnd);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-h-16 resize-none rounded-none border-0 bg-transparent shadow-none focus-visible:border-transparent focus-visible:ring-0 dark:bg-transparent"
        />
      )}

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{labels.markdownLinkTitle}</DialogTitle>
            <DialogDescription>{labels.markdownLinkDesc}</DialogDescription>
          </DialogHeader>
          <form className="flex flex-col gap-3" onSubmit={handleLinkSubmit}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="md-link-text">{labels.markdownLinkText}</Label>
              <Input
                id="md-link-text"
                value={linkText}
                onChange={(event) => setLinkText(event.target.value)}
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="md-link-url">{labels.markdownLinkUrl}</Label>
              <Input
                id="md-link-url"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="https://example.com"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLinkOpen(false)}>
                {labels.markdownCancel}
              </Button>
              <Button type="submit" disabled={!linkUrl.trim()}>
                {labels.markdownLinkInsert}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
