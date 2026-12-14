import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  parseMarkdown,
  renderMarkdown,
  renderMarkdownBlock,
  renderMarkdownListItem,
} from "../lib/renderMarkdown";
import { getThemePreset } from "../lib/themePresets";
import type { Language, PreviewSectionId, ResumeData, SectionConfig } from "../types";
import { buildPageLabel, previewCopy } from "./copy";
import { packFlowPages, type FlowBlock, type FlowPiece } from "./flowEngine";

interface PreviewPaneProps {
  language: Language;
  resume: ResumeData;
  previewContainerRef: React.RefObject<HTMLDivElement | null>;
  orderedSections: SectionConfig[];
  onSectionInteract: (sectionId: PreviewSectionId) => void;
  /** 移动端切换面板时，只有可见时才测量，避免 display:none 下量出 0 高度 */
  isActive: boolean;
}

const MM_TO_PX = 96 / 25.4;
// 页面几何固定为真实打印尺寸（A4），预览只做等比缩放，
// 保证导出 PDF 时的排版与分页测量完全一致。
const PAGE_WIDTH_PX = Math.round(210 * MM_TO_PX);

const LIST_ITEM_GAP = 4; // .markdown-content li + li 间距
const ENTRY_GAP = 10; // 经历条目之间的间距
const ENTRY_PART_GAP = 6; // 经历标题与第一块内容之间（原 resume-entry flex gap）
const MARKDOWN_BLOCK_GAP = 8; // markdown 块之间（原 markdown-content flex gap）

const FALLBACK_BLOCK_HEIGHT = 40;
const FALLBACK_ITEM_HEIGHT = 24;

interface PageSectionGroup {
  key: string;
  sectionId: PreviewSectionId;
  pieces: FlowPiece[];
}

// 同一页上连续的同模块块归为一组，整组共用一张虚线选中框；
// 跨页的模块会在每页各自成组，因此选中后每页都能看到框选范围。
const groupPagePieces = (pieces: FlowPiece[]): PageSectionGroup[] => {
  const groups: PageSectionGroup[] = [];
  pieces.forEach((piece) => {
    const last = groups[groups.length - 1];
    if (last && last.sectionId === piece.sectionId) {
      last.pieces.push(piece);
      return;
    }
    groups.push({ key: piece.key, sectionId: piece.sectionId, pieces: [piece] });
  });
  return groups;
};

// offsetHeight 不含外边距，测量时一并计入，保证与真实占位一致
const measureHeightWithMargins = (element: HTMLElement | null): number | null => {
  if (!element) return null;
  const style = window.getComputedStyle(element);
  const marginTop = Number.parseFloat(style.marginTop) || 0;
  const marginBottom = Number.parseFloat(style.marginBottom) || 0;
  return element.offsetHeight + marginTop + marginBottom;
};

const SectionBar = ({ title }: { title: string }) => (
  <div className="resume-section__bar">
    <span className="resume-section__marker" />
    <h3>{title}</h3>
  </div>
);

const InfoRow = ({ items }: { items: string[] }) => {
  const visibleItems = items.filter(Boolean);
  if (!visibleItems.length) {
    return null;
  }
  return (
    <div className="resume-info-row">
      {visibleItems.map((item, index) => (
        <span key={`${item}-${index}`}>{item}</span>
      ))}
    </div>
  );
};

const EntryHeader = ({
  title,
  subtitle,
  date,
  extra,
}: {
  title: string;
  subtitle: string;
  date: string;
  extra?: string;
}) => (
  <div className="resume-entry">
    <div className="resume-entry__header">
      <div className="resume-entry__title">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
      <span className="resume-entry__date">{date}</span>
    </div>
    {extra ? <p className="resume-entry__location">{extra}</p> : null}
  </div>
);

export const PreviewPane = ({
  language,
  resume,
  previewContainerRef,
  orderedSections,
  onSectionInteract,
  isActive,
}: PreviewPaneProps) => {
  const { profile, theme } = resume;
  const labels = previewCopy[language];
  const themePreset = getThemePreset(theme.themeId);
  const pageMargin = Number(theme.pageMargin) || 12;
  // A4 高度减去上下页边距，预留 4px 取整/亚像素余量
  const pageContentHeight = Math.floor((297 - pageMargin * 2) * MM_TO_PX) - 4;
  const measureLayerRef = useRef<HTMLDivElement>(null);
  const [displayScale, setDisplayScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [blockHeights, setBlockHeights] = useState<Record<string, number>>({});
  const [itemHeights, setItemHeights] = useState<Record<string, number>>({});
  // 预览区的两段式交互：首次点击框选模块，再次点击才定位到编辑区
  const [selectedSectionId, setSelectedSectionId] = useState<PreviewSectionId | null>(null);
  const effectiveScale = Math.min(1.5, Math.max(0.3, displayScale * zoom));
  const updateZoom = (delta: number) =>
    setZoom((current) => Math.min(1.5, Math.max(0.5, Number((current + delta).toFixed(2)))));

  const handleSectionClick =
    (sectionId: PreviewSectionId) => (event: React.MouseEvent<HTMLDivElement>) => {
      // 拖选简历文本时不触发模块交互，避免复制内容时误展开编辑区
      const textSelection = window.getSelection();
      if (textSelection && !textSelection.isCollapsed) {
        return;
      }

      event.stopPropagation();

      if (selectedSectionId === sectionId) {
        onSectionInteract(sectionId);
        return;
      }

      setSelectedSectionId(sectionId);
    };

  const handlePreviewClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedSectionId) {
      return;
    }
    // 点击纸张空白处取消框选
    if ((event.target as HTMLElement).closest("[data-preview-section]")) {
      return;
    }
    setSelectedSectionId(null);
  };

  useEffect(() => {
    if (!selectedSectionId) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedSectionId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedSectionId]);

  const pageClassName = [
    "resume-page",
    `resume-page--${themePreset.id}`,
    `resume-page--avatar-${theme.avatarStyle}`,
    `resume-page--header-${theme.headerAlign}`,
  ]
    .filter(Boolean)
    .join(" ");

  const pageStyle = useMemo(
    () =>
      ({
        "--page-width": `${PAGE_WIDTH_PX}px`,
        "--page-padding-top": `${pageMargin}mm`,
        "--page-padding-right": `${pageMargin}mm`,
        "--page-padding-bottom": `${pageMargin}mm`,
        "--page-padding-left": `${pageMargin}mm`,
        "--body-size": `${theme.baseFontSize}px`,
        "--accent-color": theme.accentColor,
        "--heading-size": `${theme.headingSize}px`,
        "--info-line-height": theme.infoLineHeight,
        "--section-spacing": `${theme.sectionSpacing}px`,
      }) as CSSProperties,
    [
      pageMargin,
      theme.accentColor,
      theme.baseFontSize,
      theme.headingSize,
      theme.infoLineHeight,
      theme.sectionSpacing,
    ],
  );

  const profileNode = useMemo(
    () => (
      <header className="resume-header">
        <div className="resume-header__main">
          <div className="resume-header__text">
            <h1>{profile.fullName || labels.profileName}</h1>
            <InfoRow
              items={[
                profile.phone ? `${labels.phone}: ${profile.phone}` : "",
                profile.email ? `${labels.email}: ${profile.email}` : "",
                profile.location ? `${labels.location}: ${profile.location}` : "",
              ]}
            />
            <InfoRow
              items={[profile.website ? `${labels.website}: ${profile.website}` : ""]}
            />
            <InfoRow
              items={[
                profile.age ? `${labels.age}: ${profile.age}` : "",
                profile.gender ? `${labels.gender}: ${profile.gender}` : "",
                profile.ethnicity ? `${labels.ethnicity}: ${profile.ethnicity}` : "",
                profile.politicalStatus
                  ? `${labels.politicalStatus}: ${profile.politicalStatus}`
                  : "",
              ]}
            />
            <InfoRow
              items={[
                profile.currentStatus ? `${labels.currentStatus}: ${profile.currentStatus}` : "",
                profile.preferredCity
                  ? `${labels.preferredCity}: ${profile.preferredCity}`
                  : "",
                profile.jobIntent || profile.title
                  ? `${labels.jobIntent}: ${profile.jobIntent || profile.title}`
                  : "",
              ]}
            />
          </div>
          {theme.showAvatar ? (
            profile.avatarUrl ? (
              <img className="resume-avatar" src={profile.avatarUrl} alt={profile.fullName} />
            ) : (
              <div className="resume-avatar resume-avatar--placeholder">{labels.avatar}</div>
            )
          ) : null}
        </div>
        {profile.summary ? (
          <div className="resume-summary markdown-content">{renderMarkdown(profile.summary)}</div>
        ) : null}
      </header>
    ),
    [labels, profile, theme.showAvatar],
  );

  const flowBlocks = useMemo<FlowBlock[]>(() => {
    const result: FlowBlock[] = [];
    const sectionGap = Number(theme.sectionSpacing) || 18;

    const pushBar = (group: string, sectionId: PreviewSectionId, title: string) => {
      result.push({
        key: `bar-${group}`,
        kind: "section-bar",
        group,
        sectionId,
        entryId: group,
        node: <SectionBar title={title} />,
        spaceBefore: sectionGap,
        keepWithNext: true,
      });
    };

    const pushContentBlocks = (
      group: string,
      sectionId: PreviewSectionId,
      entryId: string,
      content: string,
    ) => {
      parseMarkdown(content).forEach((mb, i) => {
        const key = `md-${entryId}-${i}`;
        if (mb.kind === "list") {
          // 列表按项拆分：引擎可在列表项边界断页
          result.push({
            key,
            kind: "content",
            group,
            sectionId,
            entryId,
            spaceBefore: i === 0 ? ENTRY_PART_GAP : MARKDOWN_BLOCK_GAP,
            keepWithNext: false,
            items: mb.items.map((item, idx) => ({
              key: `${key}-li-${idx}`,
              node: renderMarkdownListItem(item, `${key}-li-${idx}`),
            })),
            itemGap: LIST_ITEM_GAP,
            listOrdered: mb.ordered,
          });
          return;
        }
        result.push({
          key,
          kind: "content",
          group,
          sectionId,
          entryId,
          node: <div className="markdown-content">{renderMarkdownBlock(mb, key)}</div>,
          spaceBefore: i === 0 ? ENTRY_PART_GAP : MARKDOWN_BLOCK_GAP,
          keepWithNext: mb.kind === "heading",
        });
      });
    };

    const pushEntry = (
      group: string,
      sectionId: PreviewSectionId,
      entryId: string,
      header: ReactNode,
      content: string,
    ) => {
      result.push({
        key: `head-${entryId}`,
        kind: "entry-header",
        group,
        sectionId,
        entryId,
        node: header,
        spaceBefore: ENTRY_GAP,
        keepWithNext: true,
      });
      pushContentBlocks(group, sectionId, entryId, content);
    };

    orderedSections.forEach((section) => {
      switch (section.id) {
        case "profile":
          result.push({
            key: "profile",
            kind: "profile",
            group: "profile",
            sectionId: "profile",
            entryId: "profile",
            node: profileNode,
            spaceBefore: 0,
            keepWithNext: false,
          });
          break;
        case "education":
          if (resume.education.length) {
            pushBar("education", "education", labels.education);
            resume.education.forEach((item) => {
              pushEntry(
                "education",
                "education",
                item.id,
                <EntryHeader
                  title={item.school || labels.school}
                  subtitle={[item.degree, item.major].filter(Boolean).join(" / ")}
                  date={item.dateRange}
                />,
                item.details,
              );
            });
          }
          break;
        case "experience":
          if (resume.experience.length) {
            pushBar("experience", "experience", labels.experience);
            resume.experience.forEach((item) => {
              pushEntry(
                "experience",
                "experience",
                item.id,
                <EntryHeader
                  title={item.company || labels.company}
                  subtitle={item.role || labels.role}
                  date={item.dateRange}
                  extra={item.location}
                />,
                item.content,
              );
            });
          }
          break;
        case "projects":
          if (resume.projects.length) {
            pushBar("projects", "projects", labels.projects);
            resume.projects.forEach((item) => {
              pushEntry(
                "projects",
                "projects",
                item.id,
                <EntryHeader
                  title={item.name || labels.project}
                  subtitle={item.role || labels.projectRole}
                  date={item.dateRange}
                  extra={item.link}
                />,
                item.content,
              );
            });
          }
          break;
        case "skills":
          if (resume.skills.length) {
            pushBar("skills", "skills", labels.skills);
            resume.skills.forEach((item) => {
              result.push({
                key: `skill-${item.id}`,
                kind: "content",
                group: "skills",
                sectionId: "skills",
                entryId: "skills",
                node: (
                  <div className="resume-skill-item">
                    <strong>{item.name}</strong>
                    <span>{item.detail}</span>
                  </div>
                ),
                spaceBefore: ENTRY_GAP,
                keepWithNext: false,
              });
            });
          }
          break;
        case "customSections":
          resume.customSections.forEach((item) => {
            const group = `custom-${item.id}`;
            pushBar(group, "customSections", item.title || labels.custom);
            pushContentBlocks(group, "customSections", group, item.content);
          });
          break;
      }
    });

    return result;
  }, [orderedSections, resume, labels, profileNode, theme.sectionSpacing]);

  const flowBlockByKey = useMemo(
    () => new Map(flowBlocks.map((block) => [block.key, block])),
    [flowBlocks],
  );

  useLayoutEffect(() => {
    const node = previewContainerRef.current;
    if (!node) {
      return;
    }

    const updateScale = () => {
      // clientWidth 含内边距；扣除后为纸张可用宽度
      const style = window.getComputedStyle(node);
      const padding =
        (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
      const available = Math.max(320, Math.floor(node.clientWidth - padding));
      setDisplayScale(Math.min(1, available / PAGE_WIDTH_PX));
    };

    updateScale();

    const observer = new ResizeObserver(updateScale);
    observer.observe(node);

    return () => observer.disconnect();
  }, [previewContainerRef]);

  useLayoutEffect(() => {
    if (!isActive) {
      return;
    }

    const layer = measureLayerRef.current;
    if (!layer) {
      return;
    }

    const nextBlockHeights: Record<string, number> = {};
    layer.querySelectorAll<HTMLElement>("[data-measure-block]").forEach((el) => {
      const key = el.getAttribute("data-measure-block");
      if (key) {
        nextBlockHeights[key] = measureHeightWithMargins(el) ?? FALLBACK_BLOCK_HEIGHT;
      }
    });

    const nextItemHeights: Record<string, number> = {};
    layer.querySelectorAll<HTMLElement>("[data-measure-item]").forEach((el) => {
      const key = el.getAttribute("data-measure-item");
      if (key) {
        nextItemHeights[key] = measureHeightWithMargins(el) ?? FALLBACK_ITEM_HEIGHT;
      }
    });

    setBlockHeights(nextBlockHeights);
    setItemHeights(nextItemHeights);
  }, [isActive, pageClassName, pageStyle, profileNode, flowBlocks]);

  const pages = useMemo(
    () =>
      packFlowPages({
        blocks: flowBlocks,
        heights: blockHeights,
        itemHeights,
        maxContentHeight: pageContentHeight,
      }),
    [blockHeights, flowBlocks, itemHeights, pageContentHeight],
  );

  const pageGroups = useMemo(
    () => pages.map((page) => groupPagePieces(page.pieces)),
    [pages],
  );

  // 跨页模块只在第一段框选处显示“再次点击编辑”提示，避免每页重复出现
  const selectedAnchorKey = useMemo(() => {
    if (!selectedSectionId) {
      return null;
    }
    for (const groups of pageGroups) {
      const anchor = groups.find((group) => group.sectionId === selectedSectionId);
      if (anchor) {
        return anchor.key;
      }
    }
    return null;
  }, [pageGroups, selectedSectionId]);

  // 模块内容清空、隐藏或删除后，清除已失效的框选状态
  useEffect(() => {
    if (!selectedSectionId) {
      return;
    }
    const stillExists = pageGroups.some((groups) =>
      groups.some((group) => group.sectionId === selectedSectionId),
    );
    if (!stillExists) {
      setSelectedSectionId(null);
    }
  }, [pageGroups, selectedSectionId]);

  const renderPiece = (piece: FlowPiece): ReactNode => {
    if (piece.type === "node") {
      return piece.node;
    }
    const block = flowBlockByKey.get(piece.blockKey);
    const items = (block?.items ?? []).slice(piece.from, piece.to);
    const ListTag = block?.listOrdered ? "ol" : "ul";
    return (
      <div className="markdown-content">
        <ListTag>{items.map((item) => item.node)}</ListTag>
      </div>
    );
  };

  return (
    <section className="relative flex min-h-0 min-w-0 flex-1 print:block">
      <div
        ref={previewContainerRef}
        className="scrollbar-subtle bg-dots min-h-0 w-full flex-1 overflow-y-auto bg-muted/50 px-4 py-6 dark:bg-card/30 lg:px-8 print:overflow-visible print:bg-none print:bg-white print:p-0"
        onClick={handlePreviewClick}
      >
        <div className="preview-pages mx-auto flex w-fit flex-col items-center gap-8 print:block print:w-auto">
          {pages.map((_page, index) => (
            <article
              key={`page-${index}`}
              className="resume-page-sheet"
              style={{ width: `${PAGE_WIDTH_PX * effectiveScale}px` }}
            >
              <div className="resume-page-sheet__meta flex justify-center pb-1.5 print:hidden">
                <span className="rounded-full border bg-card/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground shadow-xs backdrop-blur">
                  {buildPageLabel(language, index, pages.length)}
                </span>
              </div>
              <div className="resume-page-frame">
                <div
                  className={pageClassName}
                  style={{ ...pageStyle, transform: `scale(${effectiveScale})` } as CSSProperties}
                >
                  <div className="resume-page__pattern" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>

                  {(pageGroups[index] ?? []).map((group) => {
                    const isSelected = selectedSectionId === group.sectionId;
                    return (
                      <div
                        key={group.key}
                        className={cn(
                          "resume-section-group",
                          isSelected && "resume-section-group--selected",
                        )}
                        data-preview-section={group.sectionId}
                        onClick={handleSectionClick(group.sectionId)}
                      >
                        {group.pieces.map((piece) => (
                          <div
                            key={piece.key}
                            className="resume-block"
                            style={{ marginTop: piece.spaceBefore }}
                          >
                            {renderPiece(piece)}
                          </div>
                        ))}
                        {isSelected && group.key === selectedAnchorKey ? (
                          <div className="resume-section-group__hint">
                            {labels.clickAgainToEdit}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="resume-measure-layer" aria-hidden="true">
          <div ref={measureLayerRef} className="resume-measure-frame" style={{ width: `${PAGE_WIDTH_PX}px` }}>
            <div className={pageClassName} style={pageStyle}>
              {flowBlocks.map((block) => (
                <div key={block.key} data-measure-block={block.key} className="resume-block">
                  {block.items ? (
                    <div className="markdown-content">
                      <ul>{block.items.map((item) => item.node)}</ul>
                    </div>
                  ) : (
                    block.node
                  )}
                </div>
              ))}
              {flowBlocks.map((block) => {
                const ListTag = block.listOrdered ? "ol" : "ul";
                return (block.items ?? []).map((item) => (
                  <div key={item.key} data-measure-item={item.key} className="resume-block">
                    <div className="markdown-content">
                      <ListTag>{item.node}</ListTag>
                    </div>
                  </div>
                ));
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 缩放控制：随容器自动适配后再叠加用户缩放 */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-0.5 rounded-full border bg-card/95 p-1 shadow-lg backdrop-blur print:hidden">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="rounded-full"
          aria-label={labels.zoomOut}
          title={labels.zoomOut}
          disabled={zoom <= 0.5}
          onClick={() => updateZoom(-0.1)}
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <button
          type="button"
          className="min-w-11 rounded-full px-1 py-1 text-center text-[11px] font-medium tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title={labels.zoomReset}
          onClick={() => setZoom(1)}
        >
          {Math.round(effectiveScale * 100)}%
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="rounded-full"
          aria-label={labels.zoomIn}
          title={labels.zoomIn}
          disabled={zoom >= 1.5}
          onClick={() => updateZoom(0.1)}
        >
          <ZoomIn className="size-3.5" />
        </Button>
      </div>
    </section>
  );
};
