import { createId } from "../lib/ids";
import { createSampleResume } from "../lib/sampleResume";
import { normalizeResume, normalizeSectionConfigs } from "./resumeData";
import type { Language, ResumeData, ResumeDocument, SectionConfig } from "../types";

const LIBRARY_KEY = "minimal-resume:library";
const LEGACY_DATA_KEY = "minimal-resume:data";
const LEGACY_UI_KEY = "minimal-resume:ui";
const LIBRARY_VERSION = 1;

export interface ResumeLibraryStore {
  version: 1;
  lastOpenedId: string | null;
  documents: ResumeDocument[];
}

interface CreateResumeInput {
  name?: string;
  data: ResumeData;
  sectionConfigs?: SectionConfig[];
  createdAt?: number;
  updatedAt?: number;
  id?: string;
}

const now = () => Date.now();

const untitledName = (language: Language): string =>
  language === "zh" ? "我的简历" : "My Resume";

const newResumeName = (language: Language): string =>
  language === "zh" ? "未命名简历" : "Untitled Resume";

const deriveDocumentName = (data: ResumeData, language: Language): string =>
  data.profile.fullName.trim() || data.profile.title.trim() || untitledName(language);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object";

const parseStoredJson = (key: string): unknown => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const normalizeDocument = (value: unknown, language: Language): ResumeDocument | null => {
  if (!isRecord(value) || !isRecord(value.data)) {
    return null;
  }

  const data = normalizeResume(value.data as unknown as ResumeData);

  return {
    id: typeof value.id === "string" && value.id.trim() ? value.id.trim() : createId("resume"),
    name:
      typeof value.name === "string" && value.name.trim()
        ? value.name.trim()
        : deriveDocumentName(data, language),
    createdAt:
      typeof value.createdAt === "number" && Number.isFinite(value.createdAt)
        ? value.createdAt
        : now(),
    updatedAt:
      typeof value.updatedAt === "number" && Number.isFinite(value.updatedAt)
        ? value.updatedAt
        : now(),
    data,
    sectionConfigs: normalizeSectionConfigs(value.sectionConfigs),
  };
};

const normalizeStore = (
  value: Record<string, unknown>,
  language: Language,
): ResumeLibraryStore => {
  const seen = new Set<string>();
  const documents = (Array.isArray(value.documents) ? value.documents : [])
    .map((item) => normalizeDocument(item, language))
    .filter((item): item is ResumeDocument => {
      if (!item || seen.has(item.id)) {
        return false;
      }
      seen.add(item.id);
      return true;
    });
  const lastOpenedId =
    typeof value.lastOpenedId === "string" &&
    documents.some((document) => document.id === value.lastOpenedId)
      ? value.lastOpenedId
      : null;

  return { version: LIBRARY_VERSION, lastOpenedId, documents };
};

export const persistLibrary = (store: ResumeLibraryStore): void => {
  window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(store));
};

export const createResumeDocument = (
  input: CreateResumeInput,
  language: Language,
): ResumeDocument => {
  const data = normalizeResume(input.data);

  return {
    id: input.id ?? createId("resume"),
    name: input.name?.trim() || newResumeName(language),
    createdAt: input.createdAt ?? now(),
    updatedAt: input.updatedAt ?? now(),
    data,
    sectionConfigs: normalizeSectionConfigs(input.sectionConfigs),
  };
};

/** 首次读取：优先迁移旧的单简历数据，否则生成一份示例简历 */
export const readLibrary = (language: Language = "zh"): ResumeLibraryStore => {
  const stored = parseStoredJson(LIBRARY_KEY);
  if (isRecord(stored) && Array.isArray(stored.documents)) {
    return normalizeStore(stored, language);
  }

  const legacyData = parseStoredJson(LEGACY_DATA_KEY);
  const legacyUi = parseStoredJson(LEGACY_UI_KEY);
  let document: ResumeDocument;

  if (isRecord(legacyData)) {
    const data = normalizeResume(legacyData as unknown as ResumeData);
    document = createResumeDocument(
      {
        name: deriveDocumentName(data, language),
        data,
        sectionConfigs: isRecord(legacyUi) ? normalizeSectionConfigs(legacyUi.sectionConfigs) : undefined,
      },
      language,
    );
  } else {
    document = createResumeDocument(
      {
        name: language === "zh" ? "示例简历" : "Sample Resume",
        data: createSampleResume(language),
      },
      language,
    );
  }

  const store: ResumeLibraryStore = {
    version: LIBRARY_VERSION,
    lastOpenedId: document.id,
    documents: [document],
  };

  try {
    persistLibrary(store);
    window.localStorage.removeItem(LEGACY_DATA_KEY);
    window.localStorage.removeItem(LEGACY_UI_KEY);
  } catch {
    // 存储不可用时仍返回内存中的数据，保证页面可用
  }

  return store;
};

export const findResumeDocument = (
  id: string,
  language: Language = "zh",
): ResumeDocument | null =>
  readLibrary(language).documents.find((document) => document.id === id) ?? null;

export const addResumeDocument = (
  input: CreateResumeInput,
  language: Language,
): { store: ResumeLibraryStore; document: ResumeDocument } => {
  const store = readLibrary(language);
  const document = createResumeDocument(input, language);
  const next: ResumeLibraryStore = {
    ...store,
    documents: [document, ...store.documents],
    lastOpenedId: document.id,
  };
  persistLibrary(next);
  return { store: next, document };
};

export const saveResumeDocument = (document: ResumeDocument): ResumeLibraryStore => {
  const store = readLibrary();
  const index = store.documents.findIndex((item) => item.id === document.id);

  if (index < 0) {
    throw new Error("resume-not-found");
  }

  const next: ResumeLibraryStore = {
    ...store,
    lastOpenedId: document.id,
    documents: store.documents.map((item, itemIndex) =>
      itemIndex === index ? document : item,
    ),
  };
  persistLibrary(next);
  return next;
};

export const renameResumeDocument = (
  id: string,
  name: string,
  language: Language,
): ResumeLibraryStore => {
  const store = readLibrary(language);
  const next: ResumeLibraryStore = {
    ...store,
    documents: store.documents.map((document) =>
      document.id === id
        ? { ...document, name: name.trim() || document.name, updatedAt: now() }
        : document,
    ),
  };
  persistLibrary(next);
  return next;
};

export const duplicateResumeDocument = (
  id: string,
  language: Language,
): { store: ResumeLibraryStore; document: ResumeDocument } => {
  const store = readLibrary(language);
  const source = store.documents.find((document) => document.id === id);

  if (!source) {
    throw new Error("resume-not-found");
  }

  const copy = createResumeDocument(
    {
      name: `${source.name}${language === "zh" ? " 副本" : " copy"}`,
      data: source.data,
      sectionConfigs: source.sectionConfigs,
    },
    language,
  );

  const next: ResumeLibraryStore = {
    ...store,
    documents: [copy, ...store.documents],
  };
  persistLibrary(next);
  return { store: next, document: copy };
};

export const deleteResumeDocument = (
  id: string,
  language: Language,
): ResumeLibraryStore => {
  const store = readLibrary(language);
  const next: ResumeLibraryStore = {
    ...store,
    documents: store.documents.filter((document) => document.id !== id),
    lastOpenedId: store.lastOpenedId === id ? null : store.lastOpenedId,
  };
  persistLibrary(next);
  return next;
};

export const markResumeOpened = (id: string): void => {
  try {
    const store = readLibrary();
    if (store.lastOpenedId === id) {
      return;
    }
    persistLibrary({ ...store, lastOpenedId: id });
  } catch {
    // 最近打开记录失败不影响编辑
  }
};

export const serializeLibraryBackup = (store: ResumeLibraryStore): string =>
  JSON.stringify(
    {
      app: "minimal-resume",
      version: LIBRARY_VERSION,
      exportedAt: new Date().toISOString(),
      documents: store.documents,
    },
    null,
    2,
  );

export const downloadLibraryBackup = (store: ResumeLibraryStore): void => {
  const blob = new Blob([serializeLibraryBackup(store)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `minimal-resume-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const importLibraryBackup = async (
  file: File,
  language: Language,
): Promise<{ store: ResumeLibraryStore; imported: number }> => {
  const text = await file.text();
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("invalid-json");
  }

  const rawDocuments = Array.isArray(parsed)
    ? parsed
    : isRecord(parsed) && Array.isArray(parsed.documents)
      ? parsed.documents
      : null;

  if (!rawDocuments) {
    throw new Error("invalid-format");
  }

  const documents = rawDocuments
    .map((item) => normalizeDocument(item, language))
    .filter((item): item is ResumeDocument => Boolean(item))
    .map((document) => ({ ...document, id: createId("resume") }));

  if (!documents.length) {
    throw new Error("no-documents");
  }

  const store = readLibrary(language);
  const next: ResumeLibraryStore = {
    ...store,
    documents: [...documents, ...store.documents],
    lastOpenedId: store.lastOpenedId ?? documents[0].id,
  };
  persistLibrary(next);
  return { store: next, imported: documents.length };
};
