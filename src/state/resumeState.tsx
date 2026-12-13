import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from "react";
import { toast } from "sonner";
import { createSampleResume } from "../lib/sampleResume";
import { createBlankResume, createEmptyItem, normalizeResume, normalizeTheme } from "./resumeData";
import { markResumeOpened, saveResumeDocument } from "./resumeLibrary";
import type {
  CollectionKey,
  Language,
  Profile,
  ResumeData,
  ResumeDocument,
  ResumeTheme,
  SectionConfig,
} from "../types";

const AUTOSAVE_DELAY = 450;

type Action =
  | { type: "reset"; payload: ResumeData }
  | { type: "update-profile"; field: keyof Profile; value: string }
  | { type: "update-theme"; field: keyof ResumeTheme; value: string | boolean }
  | { type: "apply-theme"; theme: ResumeTheme }
  | { type: "add-item"; collection: CollectionKey }
  | {
      type: "update-item";
      collection: CollectionKey;
      id: string;
      field: string;
      value: string;
    }
  | { type: "remove-item"; collection: CollectionKey; id: string }
  | { type: "move-item"; collection: CollectionKey; id: string; direction: "up" | "down" };

const moveInArray = <T,>(items: T[], index: number, direction: "up" | "down"): T[] => {
  const target = direction === "up" ? index - 1 : index + 1;

  if (target < 0 || target >= items.length) {
    return items;
  }

  const next = [...items];
  const [current] = next.splice(index, 1);
  next.splice(target, 0, current);
  return next;
};

const reducer = (state: ResumeData, action: Action): ResumeData => {
  switch (action.type) {
    case "reset":
      return normalizeResume(action.payload);
    case "update-profile":
      return {
        ...state,
        profile: {
          ...state.profile,
          [action.field]: action.value,
        },
      };
    case "update-theme":
      return {
        ...state,
        theme: {
          ...state.theme,
          [action.field]: action.value,
        },
      };
    case "apply-theme":
      return {
        ...state,
        theme: normalizeTheme(action.theme),
      };
    case "add-item":
      return {
        ...state,
        [action.collection]: [...state[action.collection], createEmptyItem(action.collection)],
      };
    case "update-item":
      return {
        ...state,
        [action.collection]: state[action.collection].map((item) =>
          item.id === action.id ? { ...item, [action.field]: action.value } : item,
        ),
      };
    case "remove-item":
      return {
        ...state,
        [action.collection]: state[action.collection].filter((item) => item.id !== action.id),
      };
    case "move-item": {
      const items = state[action.collection] as Array<{ id: string }>;
      const index = items.findIndex((item) => item.id === action.id);
      return {
        ...state,
        [action.collection]: moveInArray(items, index, action.direction),
      };
    }
    default:
      return state;
  }
};

export type SaveStatus = "saved" | "saving" | "error";

interface ResumeStateValue {
  resume: ResumeData;
  dispatch: Dispatch<Action>;
  loadSample: () => void;
  clearResume: () => void;
  sectionConfigs: SectionConfig[];
  setSectionConfigs: Dispatch<SetStateAction<SectionConfig[]>>;
  resumeName: string;
  renameResume: (name: string) => void;
  saveStatus: SaveStatus;
}

const ResumeStateContext = createContext<ResumeStateValue | null>(null);

interface ResumeStateProviderProps extends PropsWithChildren {
  language: Language;
  resumeId: string;
  initialDocument: ResumeDocument;
}

export const ResumeStateProvider = ({
  children,
  language,
  resumeId,
  initialDocument,
}: ResumeStateProviderProps) => {
  const [resume, dispatch] = useReducer(reducer, initialDocument.data);
  const [sectionConfigs, setSectionConfigs] = useState<SectionConfig[]>(
    initialDocument.sectionConfigs,
  );
  const [resumeName, setResumeName] = useState(initialDocument.name);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  const createdAtRef = useRef(initialDocument.createdAt);
  const initialSnapshotRef = useRef({
    data: initialDocument.data,
    sectionConfigs: initialDocument.sectionConfigs,
    name: initialDocument.name,
  });
  const draftRef = useRef({ resume, sectionConfigs, name: resumeName });
  draftRef.current = { resume, sectionConfigs, name: resumeName };

  const dirtyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const errorToastRef = useRef(false);

  const fallbackName = language === "zh" ? "未命名简历" : "Untitled Resume";

  const persistDraft = useCallback(() => {
    if (!dirtyRef.current) {
      return;
    }

    const draft = draftRef.current;

    try {
      saveResumeDocument({
        id: resumeId,
        name: draft.name.trim() || fallbackName,
        createdAt: createdAtRef.current,
        updatedAt: Date.now(),
        data: draft.resume,
        sectionConfigs: draft.sectionConfigs,
      });
      dirtyRef.current = false;
      errorToastRef.current = false;
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
      if (!errorToastRef.current) {
        errorToastRef.current = true;
        toast.error(
          language === "zh"
            ? "保存失败：浏览器存储空间可能已满，建议先导出备份。"
            : "Save failed: browser storage may be full. Export a backup first.",
        );
      }
    }
  }, [fallbackName, language, resumeId]);

  const persistRef = useRef(persistDraft);
  persistRef.current = persistDraft;

  const scheduleSave = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setSaveStatus("saving");
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      persistRef.current();
    }, AUTOSAVE_DELAY);
  }, []);

  useEffect(() => {
    // StrictMode 会重复执行挂载 effect；用初始快照引用判断，避免仅打开简历就被标记为已修改
    const initial = initialSnapshotRef.current;
    if (
      resume === initial.data &&
      sectionConfigs === initial.sectionConfigs &&
      resumeName === initial.name
    ) {
      return;
    }

    dirtyRef.current = true;
    scheduleSave();

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [resume, sectionConfigs, resumeName, scheduleSave]);

  useEffect(() => {
    markResumeOpened(resumeId);
  }, [resumeId]);

  // 离开页面/切到后台时立即落盘，避免防抖窗口内的最后一次修改丢失
  useEffect(() => {
    const flush = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      persistRef.current();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    };

    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      flush();
    };
  }, []);

  const value = useMemo<ResumeStateValue>(
    () => ({
      resume,
      dispatch,
      loadSample: () => dispatch({ type: "reset", payload: createSampleResume(language) }),
      clearResume: () =>
        dispatch({
          type: "reset",
          payload: createBlankResume(language, resume.theme),
        }),
      sectionConfigs,
      setSectionConfigs,
      resumeName,
      renameResume: (name) => setResumeName(name.trim() || fallbackName),
      saveStatus,
    }),
    [resume, language, sectionConfigs, resumeName, saveStatus, fallbackName],
  );

  return <ResumeStateContext.Provider value={value}>{children}</ResumeStateContext.Provider>;
};

export const useResumeState = (): ResumeStateValue => {
  const context = useContext(ResumeStateContext);

  if (!context) {
    throw new Error("useResumeState must be used within ResumeStateProvider");
  }

  return context;
};
