import { useState, useRef, type ChangeEvent } from "react";
import {
  Briefcase,
  FolderKanban,
  GraduationCap,
  LayoutTemplate,
  Plus,
  User,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import { useResumeState } from "../state/resumeState";
import type {
  CollectionKey,
  CustomSection,
  EducationItem,
  ExperienceItem,
  Language,
  ManagedSectionId,
  ProjectItem,
  ResumeData,
  SectionConfig,
  SkillItem,
} from "../types";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { editorCopy, type EditorCopy } from "./copy";
import { CollectionSection } from "./CollectionSection";
import { LabeledField } from "./LabeledField";
import { MarkdownTextarea } from "./MarkdownTextarea";
import { SectionCard } from "./SectionCard";

interface EditorPaneProps {
  language: Language;
  resume: ResumeData;
  editorContainerRef: React.RefObject<HTMLDivElement | null>;
  registerEditorSectionRef: (sectionId: ManagedSectionId) => (element: HTMLElement | null) => void;
  sectionConfigs: SectionConfig[];
  activeSectionId: ManagedSectionId | null;
  onSectionInteract: (sectionId: ManagedSectionId) => void;
  onMoveSection: (sectionId: ManagedSectionId, direction: "up" | "down") => void;
  onToggleSectionVisibility: (sectionId: ManagedSectionId) => void;
}

const sectionIcons: Record<ManagedSectionId, React.ReactNode> = {
  profile: <User className="size-3.5" />,
  education: <GraduationCap className="size-3.5" />,
  experience: <Briefcase className="size-3.5" />,
  projects: <FolderKanban className="size-3.5" />,
  skills: <Wrench className="size-3.5" />,
  customSections: <LayoutTemplate className="size-3.5" />,
};

const AVATAR_MAX_WIDTH = 400;
const AVATAR_MAX_HEIGHT = 500;

/** 把头像压缩为最长边 400×500 的 JPEG，避免大图撑爆 localStorage */
const compressAvatar = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      if (!image.width || !image.height) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("empty-image"));
        return;
      }

      const scale = Math.min(
        1,
        AVATAR_MAX_WIDTH / image.width,
        AVATAR_MAX_HEIGHT / image.height,
      );
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("canvas-unavailable"));
        return;
      }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("image-load-failed"));
    };

    image.src = objectUrl;
  });

const renderSectionSubtitle = (
  config: SectionConfig,
  resume: ResumeData,
  labels: EditorCopy,
): string => {
  switch (config.id) {
    case "profile":
      return labels.profileSubtitle;
    case "education":
      return labels.formatCount(resume.education.length);
    case "experience":
      return labels.formatCount(resume.experience.length);
    case "projects":
      return labels.formatCount(resume.projects.length);
    case "skills":
      return labels.formatCount(resume.skills.length);
    case "customSections":
      return labels.formatCount(resume.customSections.length);
  }
};

const ClearableSelect = ({
  value,
  options,
  placeholder,
  clearLabel,
  onValueChange,
}: {
  value: string;
  options: string[];
  placeholder: string;
  clearLabel: string;
  onValueChange: (value: string) => void;
}) => (
  <div className="group relative">
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        className={cn(
          "w-full",
          value &&
            "[&>svg]:transition-opacity group-hover:[&>svg]:opacity-0 group-has-[.clear-select-button:focus-visible]:[&>svg]:opacity-0 [@media(hover:none)]:[&>svg]:opacity-0",
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {value && !options.includes(value) ? (
          <SelectItem value={value}>{value}</SelectItem>
        ) : null}
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    {value ? (
      <button
        type="button"
        onClick={() => onValueChange("")}
        aria-label={clearLabel}
        title={clearLabel}
        className="clear-select-button pointer-events-none absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:pointer-events-auto focus-visible:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
      >
        <XCircle className="size-3.5" />
      </button>
    ) : null}
  </div>
);

export const EditorPane = ({
  language,
  resume,
  editorContainerRef,
  registerEditorSectionRef,
  sectionConfigs,
  activeSectionId,
  onSectionInteract,
  onMoveSection,
  onToggleSectionVisibility,
}: EditorPaneProps) => {
  const { dispatch } = useResumeState();
  const labels = editorCopy[language];
  const [avatarError, setAvatarError] = useState("");
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const updateProfile =
    (field: keyof ResumeData["profile"]) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      dispatch({ type: "update-profile", field, value: event.target.value });
    };

  const bindItem =
    <T extends EducationItem | ExperienceItem | ProjectItem | SkillItem | CustomSection>(
      collection: CollectionKey,
      item: T,
      field: string,
    ) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      dispatch({
        type: "update-item",
        collection,
        id: item.id,
        field,
        value: event.target.value,
      });
    };

  const updateProfileValue =
    (field: keyof ResumeData["profile"]) => (value: string) => {
      dispatch({ type: "update-profile", field, value });
    };

  const bindItemValue =
    <T extends EducationItem | ExperienceItem | ProjectItem | SkillItem | CustomSection>(
      collection: CollectionKey,
      item: T,
      field: string,
    ) =>
    (value: string) => {
      dispatch({
        type: "update-item",
        collection,
        id: item.id,
        field,
        value,
      });
    };

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError(labels.avatarInvalid);
      return;
    }

    try {
      // 头像只压缩后保存在本地，不保留原始大图，避免 localStorage 配额被占满
      const avatarUrl = await compressAvatar(file);
      dispatch({ type: "update-profile", field: "avatarUrl", value: avatarUrl });
      setAvatarError("");
    } catch {
      setAvatarError(labels.avatarReadError);
    }
  };

  const clearAvatar = () => {
    dispatch({ type: "update-profile", field: "avatarUrl", value: "" });
    setAvatarError("");
  };

  const gridTwo = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-3 sm:gap-y-3";

  return (
    <aside className="app-chrome h-full w-full shrink-0 border-b bg-muted/40 lg:w-[400px] lg:border-r lg:border-b-0 xl:w-[440px] print:hidden">
      {/* grid 而非 flex：滚动容器内 flex 子项会被压缩，grid 行保持自然高度；
          content-start 防止内容不足一屏时行被拉伸产生留白；
          overflow-anchor:none 禁用浏览器滚动锚定，由 WorkspacePage 显式补偿滚动 */}
      <div
        ref={editorContainerRef}
        className="scrollbar-subtle grid h-full content-start gap-3 overflow-y-auto p-3 [overflow-anchor:none]"
      >
        {sectionConfigs.map((config, index) => {
          const isProfileSection = config.id === "profile";
          const isFirstMovableSection = !isProfileSection && index === 1;
          const isLastSection = index === sectionConfigs.length - 1;
          const commonProps = {
            sectionId: config.id,
            icon: sectionIcons[config.id],
            expanded: activeSectionId === config.id && config.visible,
            hidden: !config.visible,
            registerEditorSectionRef,
            subtitle: renderSectionSubtitle(config, resume, labels),
            onActivate: onSectionInteract,
            onMove: onMoveSection,
            onToggleVisibility: onToggleSectionVisibility,
            disableMoveUp: isProfileSection || isFirstMovableSection,
            disableMoveDown: isProfileSection || isLastSection,
            lockVisibility: isProfileSection,
            labels: {
              moveUp: labels.moveUp,
              moveDown: labels.moveDown,
              show: labels.show,
              hide: labels.hide,
            },
          };

          if (config.id === "profile") {
            return (
              <SectionCard
                key={config.id}
                title={labels.profile}
                {...commonProps}
                disableMoveUp
                disableMoveDown
                hidden={false}
              >
                <div className="flex flex-col gap-2">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    aria-label={labels.avatarUpload}
                    onChange={handleAvatarUpload}
                  />
                  <div className="group flex w-full items-center gap-4 rounded-xl border bg-muted/30 px-4 py-3.5 transition-colors hover:border-primary/30 hover:bg-muted/50">
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="flex min-w-0 flex-1 items-center gap-4 text-left"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                        {resume.profile.avatarUrl ? (
                          <img
                            src={resume.profile.avatarUrl}
                            alt={resume.profile.fullName || "avatar"}
                            className="size-full object-cover"
                          />
                        ) : (
                          <Plus className="size-5" />
                        )}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-sm font-semibold">{labels.avatarTitle}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {labels.avatarSubtitle}
                        </span>
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-3">
                      {resume.profile.avatarUrl ? (
                        <button
                          type="button"
                          onClick={clearAvatar}
                          className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <X className="size-3" />
                          {labels.avatarDelete}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="text-xs font-medium text-primary"
                      >
                        {resume.profile.avatarUrl ? labels.avatarChange : labels.avatarAdd}
                      </button>
                    </div>
                  </div>
                  {avatarError ? (
                    <small className="text-xs text-destructive">{avatarError}</small>
                  ) : null}
                </div>
                <div className={gridTwo}>
                  <LabeledField label={labels.fullName}>
                    <Input value={resume.profile.fullName} onChange={updateProfile("fullName")} />
                  </LabeledField>
                  <LabeledField label={labels.title}>
                    <Input value={resume.profile.title} onChange={updateProfile("title")} />
                  </LabeledField>
                  <LabeledField label={labels.phone}>
                    <Input value={resume.profile.phone} onChange={updateProfile("phone")} />
                  </LabeledField>
                  <LabeledField label={labels.email}>
                    <Input value={resume.profile.email} onChange={updateProfile("email")} />
                  </LabeledField>
                  <LabeledField label={labels.website}>
                    <Input value={resume.profile.website} onChange={updateProfile("website")} />
                  </LabeledField>
                  <LabeledField label={labels.location}>
                    <Input value={resume.profile.location} onChange={updateProfile("location")} />
                  </LabeledField>
                  <LabeledField label={labels.age}>
                    <Input value={resume.profile.age} onChange={updateProfile("age")} />
                  </LabeledField>
                  <LabeledField label={labels.gender}>
                    <ClearableSelect
                      value={resume.profile.gender}
                      options={labels.genderOptions}
                      placeholder={labels.selectPlaceholder}
                      clearLabel={labels.clearField}
                      onValueChange={updateProfileValue("gender")}
                    />
                  </LabeledField>
                  <LabeledField label={labels.ethnicity}>
                    <Input value={resume.profile.ethnicity} onChange={updateProfile("ethnicity")} />
                  </LabeledField>
                  <LabeledField label={labels.politicalStatus}>
                    <ClearableSelect
                      value={resume.profile.politicalStatus}
                      options={labels.politicalStatusOptions}
                      placeholder={labels.selectPlaceholder}
                      clearLabel={labels.clearField}
                      onValueChange={updateProfileValue("politicalStatus")}
                    />
                  </LabeledField>
                  <LabeledField label={labels.currentStatus}>
                    <Input
                      value={resume.profile.currentStatus}
                      onChange={updateProfile("currentStatus")}
                    />
                  </LabeledField>
                  <LabeledField label={labels.preferredCity}>
                    <Input
                      value={resume.profile.preferredCity}
                      onChange={updateProfile("preferredCity")}
                    />
                  </LabeledField>
                  <div className="sm:col-span-2">
                    <LabeledField label={labels.jobIntent}>
                      <Input
                        value={resume.profile.jobIntent}
                        onChange={updateProfile("jobIntent")}
                      />
                    </LabeledField>
                  </div>
                </div>
                <LabeledField label={labels.summary}>
                  <MarkdownTextarea
                    language={language}
                    rows={5}
                    value={resume.profile.summary}
                    onValueChange={updateProfileValue("summary")}
                  />
                </LabeledField>
              </SectionCard>
            );
          }

          if (config.id === "education") {
            return (
              <CollectionSection<EducationItem>
                key={config.id}
                title={labels.education}
                collection="education"
                items={resume.education}
                addLabel={labels.addEducation}
                removeLabel={labels.remove}
                renderFields={(item) => (
                  <div className={gridTwo}>
                    <LabeledField label={labels.school}>
                      <Input value={item.school} onChange={bindItem("education", item, "school")} />
                    </LabeledField>
                    <LabeledField label={labels.degree}>
                      <Input value={item.degree} onChange={bindItem("education", item, "degree")} />
                    </LabeledField>
                    <LabeledField label={labels.major}>
                      <Input value={item.major} onChange={bindItem("education", item, "major")} />
                    </LabeledField>
                    <LabeledField label={labels.dateRange}>
                      <Input
                        value={item.dateRange}
                        onChange={bindItem("education", item, "dateRange")}
                      />
                    </LabeledField>
                    <div className="sm:col-span-2">
                      <LabeledField label={labels.details}>
                        <MarkdownTextarea
                          language={language}
                          rows={4}
                          value={item.details}
                          onValueChange={bindItemValue("education", item, "details")}
                        />
                      </LabeledField>
                    </div>
                  </div>
                )}
                {...commonProps}
              />
            );
          }

          if (config.id === "experience") {
            return (
              <CollectionSection<ExperienceItem>
                key={config.id}
                title={labels.experience}
                collection="experience"
                items={resume.experience}
                addLabel={labels.addExperience}
                removeLabel={labels.remove}
                renderFields={(item) => (
                  <>
                    <div className={gridTwo}>
                      <LabeledField label={labels.company}>
                        <Input
                          value={item.company}
                          onChange={bindItem("experience", item, "company")}
                        />
                      </LabeledField>
                      <LabeledField label={labels.role}>
                        <Input value={item.role} onChange={bindItem("experience", item, "role")} />
                      </LabeledField>
                      <LabeledField label={labels.location}>
                        <Input
                          value={item.location}
                          onChange={bindItem("experience", item, "location")}
                        />
                      </LabeledField>
                      <LabeledField label={labels.dateRange}>
                        <Input
                          value={item.dateRange}
                          onChange={bindItem("experience", item, "dateRange")}
                        />
                      </LabeledField>
                    </div>
                    <LabeledField label={labels.workContent}>
                      <MarkdownTextarea
                        language={language}
                        rows={5}
                        value={item.content}
                        onValueChange={bindItemValue("experience", item, "content")}
                      />
                    </LabeledField>
                  </>
                )}
                {...commonProps}
              />
            );
          }

          if (config.id === "projects") {
            return (
              <CollectionSection<ProjectItem>
                key={config.id}
                title={labels.projects}
                collection="projects"
                items={resume.projects}
                addLabel={labels.addProject}
                removeLabel={labels.remove}
                renderFields={(item) => (
                  <>
                    <div className={gridTwo}>
                      <LabeledField label={labels.projectName}>
                        <Input value={item.name} onChange={bindItem("projects", item, "name")} />
                      </LabeledField>
                      <LabeledField label={labels.role}>
                        <Input value={item.role} onChange={bindItem("projects", item, "role")} />
                      </LabeledField>
                      <LabeledField label={labels.dateRange}>
                        <Input
                          value={item.dateRange}
                          onChange={bindItem("projects", item, "dateRange")}
                        />
                      </LabeledField>
                      <LabeledField label={labels.link}>
                        <Input value={item.link} onChange={bindItem("projects", item, "link")} />
                      </LabeledField>
                    </div>
                    <LabeledField label={labels.projectContent}>
                      <MarkdownTextarea
                        language={language}
                        rows={5}
                        value={item.content}
                        onValueChange={bindItemValue("projects", item, "content")}
                      />
                    </LabeledField>
                  </>
                )}
                {...commonProps}
              />
            );
          }

          if (config.id === "skills") {
            return (
              <CollectionSection<SkillItem>
                key={config.id}
                title={labels.skills}
                collection="skills"
                items={resume.skills}
                addLabel={labels.addSkill}
                removeLabel={labels.remove}
                renderFields={(item) => (
                  <div className={gridTwo}>
                    <LabeledField label={labels.skillName}>
                      <Input value={item.name} onChange={bindItem("skills", item, "name")} />
                    </LabeledField>
                    <LabeledField label={labels.skillDetail}>
                      <Input value={item.detail} onChange={bindItem("skills", item, "detail")} />
                    </LabeledField>
                  </div>
                )}
                {...commonProps}
              />
            );
          }

          return (
            <CollectionSection<CustomSection>
              key={config.id}
              title={labels.customSections}
              collection="customSections"
              items={resume.customSections}
              renderItemTitle={(item) => item.title.trim() || labels.customTitle}
              addLabel={labels.addCustom}
              removeLabel={labels.remove}
              renderFields={(item) => (
                <>
                  <LabeledField label={labels.customTitle}>
                    <Input
                      value={item.title}
                      onChange={bindItem("customSections", item, "title")}
                    />
                  </LabeledField>
                  <LabeledField label={labels.customContent}>
                    <MarkdownTextarea
                      language={language}
                      rows={4}
                      value={item.content}
                      onValueChange={bindItemValue("customSections", item, "content")}
                    />
                  </LabeledField>
                </>
              )}
              {...commonProps}
            />
          );
        })}

      </div>
    </aside>
  );
};
