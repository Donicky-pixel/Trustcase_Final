import * as React from "react";
<<<<<<< HEAD
import apiClient from "@/lib/api-client";
=======
>>>>>>> origin/trustcase_dev_v2
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { UserSkill, ExperienceLevel } from "@/types/profile";
import { experienceLevelLabels } from "@/types/profile";

<<<<<<< HEAD
=======
const BACKEND_URL = "/api/v1";
>>>>>>> origin/trustcase_dev_v2

interface SkillOption {
  id: number;
  name: string;
  category: string;
}

interface SkillsTabProps {
  skills: UserSkill[];
  experienceLevel: ExperienceLevel | null;
  onAddSkill: (category: string, skillName: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onUpdateExperience: (level: ExperienceLevel) => void;
  isSaving: boolean;
}

const domainOptions = [
  "網站開發",
  "前端開發",
  "後端開發",
  "全端開發",
  "API 開發",
  "系統架構",
  "微服務架構",
  "雲端服務",
  "DevOps",
  "SRE",
  "資料庫設計",
  "資料工程",
  "大數據",
  "AI/ML",
  "深度學習",
  "NLP",
  "電腦視覺",
  "MLOps",
  "資安",
  "滲透測試",
  "行動開發",
  "iOS 開發",
  "Android 開發",
  "跨平台開發",
  "測試自動化",
  "CI/CD",
  "物聯網",
  "區塊鏈",
  "遊戲開發",
  "UI/UX",
];

const languageOptions = ["JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C",
  "C++",
  "C#",
  "Go",
  "Rust",
  "PHP",
  "Ruby",
  "Swift",
  "Kotlin",
  "Dart",
  "Scala",
  "R",
  "MATLAB",
  "SQL",
  "Bash",
  "PowerShell",
  "Lua",
  "Perl",
  "Objective-C",
  "Haskell",
  "Elixir",
  "Erlang",
  "Julia",
  "Groovy",
  "VB.NET",
  "Assembly"];

const frameworkOptions = [
  "React",
  "Next.js",
  "Vue",
  "Nuxt",
  "Angular",
  "Svelte",
  "SvelteKit",
  "Node.js",
  "Express",
  "NestJS",
  "FastAPI",
  "Django",
  "Flask",
  "Spring Boot",
  "Laravel",
  "Ruby on Rails",
  "ASP.NET Core",
  "Gin",
  "Fiber",
  "Phoenix",
  "GraphQL",
  "Apollo GraphQL",
  "Tailwind CSS",
  "Bootstrap",
  "Material UI",
  "Prisma",
  "TypeORM",
  "Docker",
  "Kubernetes",
  "Terraform",
];

/**
 * ✅ 可搜尋、多選、點選切換 的 Popover + Command
 */
function MultiSelectCombobox({
  label,
  placeholder,
  options,
  selectedValues,
  onToggle,
  disabled,
  widthClass = "w-56",
}: {
  label: string;
  placeholder: string;
  options: string[];
  selectedValues: string[];
  onToggle: (value: string) => void;
  disabled?: boolean;
  widthClass?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(widthClass, "justify-between")}
          aria-expanded={open}
        >
          {placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={cn(widthClass, "p-0")} align="end">
        <Command shouldFilter>
          <CommandInput placeholder={`搜尋${label}...`} />
          <CommandList>
            <CommandEmpty>找不到相關選項</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => {
                const selected = selectedValues.includes(opt);
                return (
                  <CommandItem
                    key={opt}
                    value={opt}
                    onSelect={() => {
                      onToggle(opt);
                      // 多選通常不關閉，使用者可以連點選多個
                      // 若你希望選一次就關閉，打開下面這行：
                      // setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selected ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {opt}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function SkillsTab({
  skills,
  experienceLevel,
  onAddSkill,
  onRemoveSkill,
  onUpdateExperience,
  isSaving,
}: SkillsTabProps) {
  // ── 從 API 抓技能選項 ──────────────────────────
  const [languageOptions, setLanguageOptions] = React.useState<string[]>([]);
  const [frameworkOptions, setFrameworkOptions] = React.useState<string[]>([]);
  const [domainOptions, setDomainOptions] = React.useState<string[]>([]);

  React.useEffect(() => {
    const fetchSkillOptions = async () => {
      try {
<<<<<<< HEAD
        const [langData, fwData, domData] = await Promise.all([
          apiClient<SkillOption[]>("/skills?category=language"),
          apiClient<SkillOption[]>("/skills?category=framework"),
          apiClient<SkillOption[]>("/skills?category=domain"),
        ]);
        setLanguageOptions(langData.map((s) => s.name.trim()));
        setFrameworkOptions(fwData.map((s) => s.name.trim()));
        setDomainOptions(domData.map((s) => s.name.trim()));
=======
        const [langRes, fwRes, domRes] = await Promise.all([
          fetch(`${BACKEND_URL}/skills?category=language`),
          fetch(`${BACKEND_URL}/skills?category=framework`),
          fetch(`${BACKEND_URL}/skills?category=domain`),
        ]);

        if (langRes.ok) {
          const data: SkillOption[] = await langRes.json();
          setLanguageOptions(data.map((s) => s.name.trim()));
        }
        if (fwRes.ok) {
          const data: SkillOption[] = await fwRes.json();
          setFrameworkOptions(data.map((s) => s.name.trim()));
        }
        if (domRes.ok) {
          const data: SkillOption[] = await domRes.json();
          setDomainOptions(data.map((s) => s.name.trim()));
        }
>>>>>>> origin/trustcase_dev_v2
      } catch (err) {
        console.error("抓取技能清單失敗:", err);
      }
    };

    fetchSkillOptions();
  }, []);

  const languageSkills = skills.filter((s) => s.category === "language");
  const frameworkSkills = skills.filter((s) => s.category === "framework");
  const domainSkills = skills.filter((s) => s.category === "domain");

  const toggleSkill = (category: string, value: string) => {
    const existing = skills.find(
      (s) => s.category === category && s.skill_name === value
    );
    if (existing) onRemoveSkill(existing.id);
    else onAddSkill(category, value);
  };

  const selectedLanguages = languageSkills.map((s) => s.skill_name);
  const selectedFrameworks = frameworkSkills.map((s) => s.skill_name);
  const selectedDomains = domainSkills.map((s) => s.skill_name);

  return (
    <div className="space-y-10">
      {/* 程式語言 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">程式語言</Label>
          <MultiSelectCombobox
            label="語言"
            placeholder="選擇語言"
            options={languageOptions}
            selectedValues={selectedLanguages}
            onToggle={(v) => toggleSkill("language", v)}
            disabled={isSaving}
            widthClass="w-56"
          />
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          {languageSkills.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚未選擇程式語言</p>
          ) : (
            languageSkills.map((skill) => (
              <Badge key={`${skill.category}-${skill.skill_name}`} variant="secondary" className="px-3 py-1 text-sm">
                {skill.skill_name}
                <button type="button" onClick={() => onRemoveSkill(skill.id)} className="ml-2 hover:text-red-500">
                  <X size={14} />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* 框架 / 工具 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">框架 / 工具</Label>
          <MultiSelectCombobox
            label="框架"
            placeholder="選擇框架"
            options={frameworkOptions}
            selectedValues={selectedFrameworks}
            onToggle={(v) => toggleSkill("framework", v)}
            disabled={isSaving}
            widthClass="w-56"
          />
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          {frameworkSkills.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚未選擇框架</p>
          ) : (
            frameworkSkills.map((skill) => (
              <Badge key={`${skill.category}-${skill.skill_name}`} variant="secondary" className="px-3 py-1 text-sm">
                {skill.skill_name}
                <button type="button" onClick={() => onRemoveSkill(skill.id)} className="ml-2 hover:text-red-500">
                  <X size={14} />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* 專長領域 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">專長領域</Label>
          <MultiSelectCombobox
            label="領域"
            placeholder="選擇領域"
            options={domainOptions}
            selectedValues={selectedDomains}
            onToggle={(v) => toggleSkill("domain", v)}
            disabled={isSaving}
            widthClass="w-56"
          />
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          {domainSkills.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚未選擇專長領域</p>
          ) : (
            domainSkills.map((skill) => (
              <Badge key={`${skill.category}-${skill.skill_name}`} variant="secondary" className="px-3 py-1 text-sm">
                {skill.skill_name}
                <button type="button" onClick={() => onRemoveSkill(skill.id)} className="ml-2 hover:text-red-500">
                  <X size={14} />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* 經驗年資 */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">經驗年資</Label>
        <Select
          value={experienceLevel || "less_than_1"}
          onValueChange={(v) => onUpdateExperience(v as ExperienceLevel)}
        >
          <SelectTrigger className="w-60">
            <SelectValue placeholder="選擇年資" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(experienceLevelLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}