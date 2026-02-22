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
import { X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserSkill, ExperienceLevel } from "@/types/profile";
import { experienceLevelLabels } from "@/types/profile";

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
  "API 開發",
  "系統架構",
  "AI/ML",
  "行動開發",
  "雲端服務",
  "資料庫設計",
  "DevOps",
];

const languageOptions = ["JavaScript", "TypeScript", "Python", "Java", "C++"];

const frameworkOptions = ["React", "Next.js", "Vue", "Node.js", "FastAPI"];

export function SkillsTab({
  skills,
  experienceLevel,
  onAddSkill,
  onRemoveSkill,
  onUpdateExperience,
  isSaving,
}: SkillsTabProps) {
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

  return (
    <div className="space-y-10">
      {/* ================= 程式語言 ================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">程式語言</Label>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="default" disabled={isSaving}>
                選擇語言
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48">
              {languageOptions.map((lang) => {
                const isSelected = skills.some(
                  (s) => s.category === "language" && s.skill_name === lang
                );

                return (
                  <DropdownMenuCheckboxItem
                    key={lang}
                    checked={isSelected}
                    onCheckedChange={() => toggleSkill("language", lang)}
                  >
                    {lang}
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {languageSkills.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚未選擇程式語言</p>
          ) : (
            languageSkills.map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="px-3 py-1 text-sm"
              >
                {skill.skill_name}
                <button
                  type="button"
                  onClick={() => onRemoveSkill(skill.id)}
                  className="ml-2 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* ================= 框架 ================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">框架 / 工具</Label>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="default" disabled={isSaving}>
                選擇框架
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48">
              {frameworkOptions.map((fw) => {
                const isSelected = skills.some(
                  (s) => s.category === "framework" && s.skill_name === fw
                );

                return (
                  <DropdownMenuCheckboxItem
                    key={fw}
                    checked={isSelected}
                    onCheckedChange={() => toggleSkill("framework", fw)}
                  >
                    {fw}
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {frameworkSkills.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚未選擇框架</p>
          ) : (
            frameworkSkills.map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="px-3 py-1 text-sm"
              >
                {skill.skill_name}
                <button
                  type="button"
                  onClick={() => onRemoveSkill(skill.id)}
                  className="ml-2 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* ================= 專長領域 ================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">專長領域</Label>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="default" disabled={isSaving}>
                選擇領域
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48">
              {domainOptions.map((domain) => {
                const isSelected = skills.some(
                  (s) => s.category === "domain" && s.skill_name === domain
                );

                return (
                  <DropdownMenuCheckboxItem
                    key={domain}
                    checked={isSelected}
                    onCheckedChange={() => toggleSkill("domain", domain)}
                  >
                    {domain}
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {domainSkills.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚未選擇專長領域</p>
          ) : (
            domainSkills.map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="px-3 py-1 text-sm"
              >
                {skill.skill_name}
                <button
                  type="button"
                  onClick={() => onRemoveSkill(skill.id)}
                  className="ml-2 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* ================= 經驗 ================= */}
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