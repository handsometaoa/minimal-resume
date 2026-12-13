import { createId } from "../lib/ids";
import { createSampleResume } from "../lib/sampleResume";
import { defaultSectionConfigs } from "../lib/sectionConfigs";
import { getThemePreset, isThemeId } from "../lib/themePresets";
import type {
  CollectionKey,
  CustomSection,
  EducationItem,
  ExperienceItem,
  Language,
  ManagedSectionId,
  Profile,
  ProjectItem,
  ResumeData,
  ResumeTheme,
  SectionConfig,
  SkillItem,
} from "../types";

export type CollectionItemMap = {
  education: EducationItem;
  experience: ExperienceItem;
  projects: ProjectItem;
  skills: SkillItem;
  customSections: CustomSection;
};

type LegacyTextListItem = {
  bullets?: string[];
  content?: string;
};

const normalizeMarkdownText = (value: unknown): string =>
  typeof value === "string" ? value : "";

const normalizeItemContent = <T extends LegacyTextListItem>(item: T): T & { content: string } => ({
  ...item,
  content:
    typeof item.content === "string"
      ? item.content
      : Array.isArray(item.bullets)
        ? item.bullets
            .filter((bullet) => typeof bullet === "string" && bullet.trim())
            .map((bullet) => `- ${bullet}`)
            .join("\n")
        : "",
});

export const createEmptyProfile = (): Profile => ({
  fullName: "",
  title: "",
  location: "",
  phone: "",
  email: "",
  website: "",
  age: "",
  gender: "",
  ethnicity: "",
  politicalStatus: "",
  currentStatus: "",
  preferredCity: "",
  jobIntent: "",
  summary: "",
  avatarUrl: "",
});

export const createEmptyItem = <T extends CollectionKey>(collection: T): CollectionItemMap[T] => {
  switch (collection) {
    case "education":
      return {
        id: createId("edu"),
        school: "",
        degree: "",
        major: "",
        dateRange: "",
        details: "",
      } as CollectionItemMap[T];
    case "experience":
      return {
        id: createId("exp"),
        company: "",
        role: "",
        location: "",
        dateRange: "",
        content: "",
      } as CollectionItemMap[T];
    case "projects":
      return {
        id: createId("proj"),
        name: "",
        role: "",
        dateRange: "",
        link: "",
        content: "",
      } as CollectionItemMap[T];
    case "skills":
      return {
        id: createId("skill"),
        name: "",
        detail: "",
      } as CollectionItemMap[T];
    case "customSections":
      return {
        id: createId("custom"),
        title: "",
        content: "",
      } as CollectionItemMap[T];
  }
};

export const normalizeProfile = (profile: Profile | undefined): Profile => ({
  ...createEmptyProfile(),
  ...profile,
  summary: normalizeMarkdownText(profile?.summary),
  avatarUrl: normalizeMarkdownText(profile?.avatarUrl),
});

export const normalizeTheme = (theme: ResumeTheme | undefined): ResumeTheme => {
  const preset = getThemePreset(isThemeId(theme?.themeId) ? theme.themeId : "classic").values;
  const headerAlign =
    theme?.headerAlign === "center" || theme?.headerAlign === "right"
      ? theme.headerAlign
      : "left";
  const baseFontSize = Number(theme?.baseFontSize);
  const pageMargin = Number(theme?.pageMargin);
  return {
    ...preset,
    ...theme,
    themeId: preset.themeId,
    headerAlign,
    baseFontSize:
      Number.isFinite(baseFontSize) && baseFontSize >= 10 && baseFontSize <= 20
        ? String(baseFontSize)
        : preset.baseFontSize,
    pageMargin:
      Number.isFinite(pageMargin) && pageMargin >= 6 && pageMargin <= 24
        ? String(pageMargin)
        : preset.pageMargin,
  };
};

export const normalizeCollection = <T,>(items: unknown): T[] =>
  (Array.isArray(items) ? items : []).filter(
    (item): item is T => Boolean(item) && typeof item === "object",
  );

export const normalizeResume = (resume: ResumeData): ResumeData => ({
  profile: normalizeProfile(resume?.profile),
  theme: normalizeTheme(resume?.theme),
  education: normalizeCollection<EducationItem>(resume?.education).map((item) => ({
    ...createEmptyItem("education"),
    ...item,
    details: normalizeMarkdownText(item.details),
  })),
  experience: normalizeCollection<ExperienceItem>(resume?.experience).map((item) => ({
    ...createEmptyItem("experience"),
    ...normalizeItemContent(item),
  })),
  projects: normalizeCollection<ProjectItem>(resume?.projects).map((item) => ({
    ...createEmptyItem("projects"),
    ...normalizeItemContent(item),
  })),
  skills: normalizeCollection<SkillItem>(resume?.skills).map((item) => ({
    ...createEmptyItem("skills"),
    ...item,
  })),
  customSections: normalizeCollection<CustomSection>(resume?.customSections).map((item) => ({
    ...createEmptyItem("customSections"),
    ...item,
    content: normalizeMarkdownText(item.content),
  })),
});

export const createBlankResume = (language: Language, theme: ResumeTheme): ResumeData => ({
  ...createSampleResume(language),
  profile: createEmptyProfile(),
  education: [],
  experience: [],
  projects: [],
  skills: [],
  customSections: [],
  theme,
});

/** 合并默认模块配置与已保存的顺序/显隐，缺失或未知模块自动补齐 */
export const normalizeSectionConfigs = (configs: unknown): SectionConfig[] => {
  const fallback = defaultSectionConfigs();
  const stored = (Array.isArray(configs) ? configs : [])
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => ({ id: item.id, visible: item.visible }))
    .filter((item) => fallback.some((config) => config.id === item.id)) as Array<{
    id: ManagedSectionId;
    visible?: unknown;
  }>;

  const merged = fallback.map((item) => {
    const matched = stored.find((config) => config.id === item.id);
    return matched ? { ...item, visible: matched.visible !== false } : item;
  });

  const ordered: SectionConfig[] = [];
  stored.forEach((config) => {
    const matched = merged.find((item) => item.id === config.id);
    if (matched && !ordered.some((item) => item.id === matched.id)) {
      ordered.push(matched);
    }
  });

  return ordered.concat(merged.filter((item) => !ordered.some((orderedItem) => orderedItem.id === item.id)));
};
