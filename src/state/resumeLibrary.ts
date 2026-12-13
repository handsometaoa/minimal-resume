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

const MAX_AVATAR_LENGTH = 80_000;

const isQuotaExceeded = (error: unknown): boolean =>
  error instanceof DOMException &&
  (error.name === "QuotaExceededError" ||
    error.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    error.code === 22 ||
    error.code === 1014);

const stripOversizedAvatars = (
  store: ResumeLibraryStore,
  minLength: number,
): ResumeLibraryStore => {
  let changed = false;
  const documents = store.documents.map((document) => {
    const avatar = document.data.profile.avatarUrl;
    if (!avatar || avatar.length < minLength) {
      return document;
    }
    changed = true;
    return {
      ...document,
      data: {
        ...document.data,
        profile: { ...document.data.profile, avatarUrl: "" },
      },
    };
  });
  return changed ? { ...store, documents } : store;
};

let cachedRaw: string | null = null;
let cachedStore: ResumeLibraryStore | null = null;
let storageCleanupApplied = false;

/** 读取并清除一次“已移除超大头像”的提示标记 */
export const consumeStorageCleanup = (): boolean => {
  const applied = storageCleanupApplied;
  storageCleanupApplied = false;
  return applied;
};

interface PersistLibraryOptions {
  /** 读取时的规范化写入不主动移除头像，避免一打开页面就丢失用户头像 */
  allowAvatarStrip?: boolean;
}

/**
 * 写入简历库。空间不足时先释放旧值再重试；
 * 仍不足则按大小逐级移除旧版超大头像，保证删除、重命名、新建等操作可完成。
 */
export const persistLibrary = (
  store: ResumeLibraryStore,
  options: PersistLibraryOptions = {},
): ResumeLibraryStore => {
  const { allowAvatarStrip = true } = options;
  const previousRaw = window.localStorage.getItem(LIBRARY_KEY);
  const restorePrevious = () => {
    if (previousRaw === null) {
      return;
    }
    try {
      window.localStorage.setItem(LIBRARY_KEY, previousRaw);
    } catch {
      // 旧数据仍无法写回时保持现状，避免覆盖其他键
    }
  };

  let next = store;
  let payload = JSON.stringify(next);

  try {
    window.localStorage.setItem(LIBRARY_KEY, payload);
  } catch (error) {
    if (!isQuotaExceeded(error)) {
      throw error;
    }

    window.localStorage.removeItem(LIBRARY_KEY);
    try {
      window.localStorage.setItem(LIBRARY_KEY, payload);
    } catch (retryError) {
      if (!isQuotaExceeded(retryError)) {
        restorePrevious();
        throw retryError;
      }

      let saved = false;
      if (allowAvatarStrip) {
        for (const threshold of [MAX_AVATAR_LENGTH, 20_000, 0]) {
          const stripped = stripOversizedAvatars(next, threshold);
          if (stripped === next) {
            continue;
          }
          next = stripped;
          payload = JSON.stringify(next);
          try {
            window.localStorage.setItem(LIBRARY_KEY, payload);
            storageCleanupApplied = true;
            saved = true;
            break;
          } catch (stripError) {
            if (!isQuotaExceeded(stripError)) {
              restorePrevious();
              throw stripError;
            }
          }
        }
      }

      if (!saved) {
        restorePrevious();
        throw new Error("storage-quota-exceeded");
      }
    }
  }

  cachedStore = next;
  cachedRaw = payload;
  return next;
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
  const raw = window.localStorage.getItem(LIBRARY_KEY);
  if (cachedStore && cachedRaw === raw) {
    return cachedStore;
  }

  let stored: unknown = null;
  try {
    stored = raw ? JSON.parse(raw) : null;
  } catch {
    stored = null;
  }

  if (isRecord(stored) && Array.isArray(stored.documents)) {
    const normalized = normalizeStore(stored, language);
    const normalizedRaw = JSON.stringify(normalized);

    if (normalizedRaw !== raw) {
      try {
        return persistLibrary(normalized, { allowAvatarStrip: false });
      } catch {
        // 存储不可用时保留内存中的稳定数据，避免每次读取都生成新的文档 ID
        cachedStore = normalized;
        cachedRaw = raw;
        return normalized;
      }
    }

    cachedStore = normalized;
    cachedRaw = raw;
    return normalized;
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
    const persisted = persistLibrary(store, { allowAvatarStrip: false });
    window.localStorage.removeItem(LEGACY_DATA_KEY);
    window.localStorage.removeItem(LEGACY_UI_KEY);
    return persisted;
  } catch {
    // 存储不可用时仍返回内存中的数据，保证页面可用
    cachedStore = store;
    cachedRaw = raw;
    return store;
  }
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
  const persisted = persistLibrary(next);
  return { store: persisted, document };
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
  return persistLibrary(next);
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
  return persistLibrary(next);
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
  const persisted = persistLibrary(next);
  return { store: persisted, document: copy };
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
  return persistLibrary(next);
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
  const persisted = persistLibrary(next);
  return { store: persisted, imported: documents.length };
};
