import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { themePresets } from "../lib/themePresets";
import { useResumeState } from "../state/resumeState";
import type { Language, ResumeTheme } from "../types";
import { editorCopy } from "./copy";
import { LabeledField } from "./LabeledField";

const SettingsSwitch = ({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => (
  <Label className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
    <span className="text-xs font-medium text-muted-foreground">{label}</span>
    <Switch checked={checked} onCheckedChange={onCheckedChange} />
  </Label>
);

const gridTwo = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-3 sm:gap-y-3";

/** 工作台顶栏「版式微调」下拉面板 */
export const LayoutSettingsPanel = ({ language }: { language: Language }) => {
  const { resume, dispatch } = useResumeState();
  const labels = editorCopy[language];

  const updateThemeField =
    (field: keyof ResumeTheme) => (value: string | boolean) => {
      dispatch({ type: "update-theme", field, value });
    };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {labels.stylePreset}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {themePresets.map((preset) => {
            const selected = resume.theme.themeId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={selected}
                onClick={() => dispatch({ type: "apply-theme", theme: preset.values })}
                className={cn(
                  "flex min-w-0 items-center gap-1.5 rounded-md border px-2 py-1.5 text-left text-[11px] transition-colors",
                  selected
                    ? "border-primary/40 bg-primary/5 font-medium text-primary ring-1 ring-primary/20"
                    : "text-muted-foreground hover:border-primary/30 hover:bg-muted/50",
                )}
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: preset.values.accentColor }}
                />
                <span className="truncate">{preset.name[language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={gridTwo}>
        <LabeledField label={labels.themeColor}>
          <input
            type="color"
            value={resume.theme.accentColor}
            onChange={(event) => updateThemeField("accentColor")(event.target.value)}
            className="h-9 w-full cursor-pointer rounded-md border border-input bg-background px-1"
          />
        </LabeledField>
        <LabeledField label={`${labels.headingSize} · ${resume.theme.headingSize}px`}>
          <Slider
            min={20}
            max={40}
            step={1}
            value={[Number(resume.theme.headingSize)]}
            onValueChange={(values) => updateThemeField("headingSize")(String(values[0]))}
          />
        </LabeledField>
        <LabeledField label={`${labels.baseFontSize} · ${resume.theme.baseFontSize}px`}>
          <Slider
            min={10}
            max={16}
            step={0.5}
            value={[Number(resume.theme.baseFontSize)]}
            onValueChange={(values) => updateThemeField("baseFontSize")(String(values[0]))}
          />
        </LabeledField>
        <LabeledField label={`${labels.lineHeight} · ${resume.theme.infoLineHeight}`}>
          <Slider
            min={1}
            max={2}
            step={0.05}
            value={[Number(resume.theme.infoLineHeight)]}
            onValueChange={(values) => updateThemeField("infoLineHeight")(String(values[0]))}
          />
        </LabeledField>
        <LabeledField label={`${labels.pageMargin} · ${resume.theme.pageMargin}mm`}>
          <Slider
            min={8}
            max={20}
            step={1}
            value={[Number(resume.theme.pageMargin)]}
            onValueChange={(values) => updateThemeField("pageMargin")(String(values[0]))}
          />
        </LabeledField>
        <LabeledField label={`${labels.sectionSpacing} · ${resume.theme.sectionSpacing}px`}>
          <Slider
            min={12}
            max={28}
            step={1}
            value={[Number(resume.theme.sectionSpacing)]}
            onValueChange={(values) => updateThemeField("sectionSpacing")(String(values[0]))}
          />
        </LabeledField>
      </div>

      <LabeledField label={labels.headerAlign}>
        <div className="flex rounded-md border p-0.5">
          {[
            { value: "left" as const, label: labels.alignLeft },
            { value: "center" as const, label: labels.alignCenter },
            { value: "right" as const, label: labels.alignRight },
          ].map((option) => {
            const selected = resume.theme.headerAlign === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => updateThemeField("headerAlign")(option.value)}
                className={cn(
                  "flex-1 rounded-sm px-2 py-1.5 text-xs transition-colors",
                  selected
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-muted/50",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </LabeledField>

      <div className="grid items-end gap-2 sm:grid-cols-2">
        <SettingsSwitch
          label={labels.showAvatar}
          checked={resume.theme.showAvatar}
          onCheckedChange={updateThemeField("showAvatar")}
        />
        <LabeledField label={labels.avatarStyle}>
          <Select
            value={resume.theme.avatarStyle}
            onValueChange={updateThemeField("avatarStyle")}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="square">{labels.square}</SelectItem>
              <SelectItem value="rounded">{labels.rounded}</SelectItem>
            </SelectContent>
          </Select>
        </LabeledField>
      </div>
    </div>
  );
};
