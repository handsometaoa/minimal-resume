import type { ReactNode } from "react";

export interface MarkdownListItem {
  text: string;
  children: MarkdownList | null;
}

export interface MarkdownList {
  ordered: boolean;
  items: MarkdownListItem[];
}

export type MarkdownBlock =
  | { kind: "heading"; level: 3 | 4 | 5; text: string }
  | { kind: "paragraph"; lines: string[] }
  | { kind: "list"; ordered: boolean; items: MarkdownListItem[] };

const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const applyInlineMarkdown = (text: string): string => {
  let output = escapeHtml(text);
  output = output.replace(/`([^`]+)`/g, "<code>$1</code>");
  output = output.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  output = output.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  output = output.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  return output;
};

const renderInline = (text: string, key: string): ReactNode => (
  <span key={key} dangerouslySetInnerHTML={{ __html: applyInlineMarkdown(text) }} />
);

const LIST_LINE_RE = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

interface RawListLine {
  level: number;
  ordered: boolean;
  text: string;
}

const parseListLine = (line: string): RawListLine | null => {
  const match = line.match(LIST_LINE_RE);
  if (!match) {
    return null;
  }

  const indent = match[1].replace(/\t/g, "  ").length;
  return {
    level: Math.floor(indent / 2),
    ordered: /\d+\./.test(match[2]),
    text: match[3],
  };
};

/** 把连续的列表行按缩进组装成可嵌套的列表树（2 个空格一层） */
const buildList = (lines: RawListLine[]): { ordered: boolean; items: MarkdownListItem[] } => {
  const baseLevel = lines[0]?.level ?? 0;
  const root: MarkdownList = { ordered: lines[0]?.ordered ?? false, items: [] };
  const stack: Array<{ level: number; list: MarkdownList }> = [{ level: baseLevel, list: root }];

  lines.forEach((line) => {
    const level = Math.max(baseLevel, line.level);

    while (stack.length > 1 && level < stack[stack.length - 1].level) {
      stack.pop();
    }

    if (level > stack[stack.length - 1].level) {
      const currentItems = stack[stack.length - 1].list.items;
      const parent = currentItems[currentItems.length - 1];
      if (parent) {
        const childList: MarkdownList = { ordered: line.ordered, items: [] };
        parent.children = childList;
        stack.push({ level: stack[stack.length - 1].level + 1, list: childList });
      }
    }

    stack[stack.length - 1].list.items.push({ text: line.text, children: null });
  });

  return { ordered: root.ordered, items: root.items };
};

/** 将 Markdown 文本解析为结构化块，供流式分页按块/列表项拆分排版 */
export const parseMarkdown = (value: string): MarkdownBlock[] => {
  const lines = value.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let rawListLines: RawListLine[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({ kind: "paragraph", lines: paragraph });
    paragraph = [];
  };

  const flushList = () => {
    if (!rawListLines.length) return;
    const list = buildList(rawListLines);
    blocks.push({ kind: "list", ordered: list.ordered, items: list.items });
    rawListLines = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      return;
    }

    const listLine = parseListLine(line);
    if (listLine) {
      flushParagraph();
      rawListLines.push(listLine);
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({
        kind: "heading",
        level: Math.min(headingMatch[1].length + 2, 5) as 3 | 4 | 5,
        text: headingMatch[2],
      });
      return;
    }

    flushList();
    paragraph.push(trimmed);
  });

  flushParagraph();
  flushList();

  return blocks;
};

const renderList = (list: MarkdownList, key: string): ReactNode => {
  const Tag = list.ordered ? "ol" : "ul";
  return (
    <Tag key={key}>
      {list.items.map((item, index) => renderMarkdownListItem(item, `${key}-li-${index}`))}
    </Tag>
  );
};

export const renderMarkdownBlock = (block: MarkdownBlock, key: string): ReactNode => {
  switch (block.kind) {
    case "heading": {
      const Tag = `h${block.level}` as "h3" | "h4" | "h5";
      return <Tag key={key}>{renderInline(block.text, `${key}-text`)}</Tag>;
    }
    case "paragraph":
      return (
        <p
          key={key}
          dangerouslySetInnerHTML={{ __html: block.lines.map((line) => applyInlineMarkdown(line)).join("<br />") }}
        />
      );
    case "list":
      return renderList({ ordered: block.ordered, items: block.items }, key);
  }
};

/** 单个列表项节点，供流式分页把列表按项拆分渲染；嵌套列表随父项一起移动 */
export const renderMarkdownListItem = (item: MarkdownListItem, key: string): ReactNode => (
  <li key={key}>
    {renderInline(item.text, `${key}-text`)}
    {item.children ? renderList(item.children, `${key}-children`) : null}
  </li>
);

export const renderMarkdown = (value: string): ReactNode[] =>
  parseMarkdown(value).map((block, index) => renderMarkdownBlock(block, `md-${index}`));
