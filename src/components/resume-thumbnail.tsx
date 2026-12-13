import { cn } from "@/lib/utils";
import { previewCopy } from "../preview/copy";
import type { Language, ResumeData } from "../types";

interface ResumeThumbnailProps {
  data: ResumeData;
  language: Language;
  className?: string;
}

const PlaceholderLine = () => <div className="h-[2px] w-full rounded-full bg-zinc-200" />;

/** 简历库卡片上的数据驱动缩略纸面 */
export const ResumeThumbnail = ({ data, language, className }: ResumeThumbnailProps) => {
  const labels = previewCopy[language];
  const accentColor = data.theme.accentColor;
  const name = data.profile.fullName.trim() || labels.profileName;
  const title = data.profile.title.trim() || labels.profileTitle;
  const contact =
    [data.profile.phone, data.profile.email].filter(Boolean).join("  ·  ") ||
    [labels.phone, labels.email].join("  ·  ");

  const sections = [
    {
      label: labels.education,
      entry: data.education[0]?.school ?? "",
      date: data.education[0]?.dateRange ?? "",
    },
    {
      label: labels.experience,
      entry: data.experience[0]?.company ?? "",
      date: data.experience[0]?.dateRange ?? "",
    },
    {
      label: labels.projects,
      entry: data.projects[0]?.name ?? "",
      date: data.projects[0]?.dateRange ?? "",
    },
  ];
  const skills = data.skills.slice(0, 3);

  return (
    <div
      className={cn(
        "aspect-[210/245] w-full overflow-hidden rounded-md border border-zinc-200/90 bg-white p-3.5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.18)]",
        className,
      )}
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-bold leading-tight tracking-tight text-zinc-900">
            {name}
          </div>
          <div className="mt-0.5 truncate text-[7px] text-zinc-500">{title}</div>
        </div>
        {data.theme.showAvatar ? (
          data.profile.avatarUrl ? (
            <img
              src={data.profile.avatarUrl}
              alt=""
              className={cn(
                "size-8 shrink-0 object-cover ring-1 ring-zinc-200",
                data.theme.avatarStyle === "rounded" ? "rounded-full" : "rounded-sm",
              )}
            />
          ) : (
            <div className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-zinc-100 text-[5px] text-zinc-400">
              {labels.avatar}
            </div>
          )
        ) : null}
      </div>

      <div className="mt-1.5 truncate text-[5px] text-zinc-500">{contact}</div>
      <div className="mt-1.5 space-y-0.5">
        <PlaceholderLine />
        <div className="h-[2px] w-11/12 rounded-full bg-zinc-200" />
      </div>

      <div className="mt-2 space-y-2">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="flex items-center gap-1">
              <span
                className="h-2.5 w-[2px] rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span className="text-[6px] font-semibold text-zinc-700">{section.label}</span>
              <span
                className="h-[1.5px] flex-1 rounded-full"
                style={{ backgroundColor: accentColor, opacity: 0.16 }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              {section.entry ? (
                <span className="truncate text-[5.5px] font-medium text-zinc-600">
                  {section.entry}
                </span>
              ) : (
                <span className="h-[3px] w-16 rounded-full bg-zinc-200" />
              )}
              {section.date ? (
                <span className="shrink-0 text-[5px] text-zinc-400">{section.date}</span>
              ) : null}
            </div>
            <div className="mt-1 space-y-0.5">
              <div className="h-[2px] w-full rounded-full bg-zinc-200" />
              <div className="h-[2px] w-4/5 rounded-full bg-zinc-200" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2">
        <div className="flex items-center gap-1">
          <span
            className="h-2.5 w-[2px] rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <span className="text-[6px] font-semibold text-zinc-700">{labels.skills}</span>
          <span
            className="h-[1.5px] flex-1 rounded-full"
            style={{ backgroundColor: accentColor, opacity: 0.16 }}
          />
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {skills.length
            ? skills.map((skill) => (
                <span
                  key={skill.id}
                  className="rounded-[2px] px-1 py-0.5 text-[5px] text-zinc-500"
                  style={{ backgroundColor: `${accentColor}18` }}
                >
                  {skill.name || labels.profileTitle}
                </span>
              ))
            : [0, 1, 2].map((item) => (
                <span
                  key={item}
                  className="h-2 w-6 rounded-[2px]"
                  style={{ backgroundColor: item === 0 ? `${accentColor}24` : "#e4e4e7" }}
                />
              ))}
        </div>
      </div>
    </div>
  );
};
