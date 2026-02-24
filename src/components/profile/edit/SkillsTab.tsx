import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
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

export function SkillsTab({
  skills,
  experienceLevel,
  onAddSkill,
  onRemoveSkill,
  onUpdateExperience,
  isSaving,
}: SkillsTabProps) {
  const [newLanguage, setNewLanguage] = useState("");
  const [newFramework, setNewFramework] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<string[]>(
    skills.filter((s) => s.category === "domain").map((s) => s.skill_name)
  );

  const languageSkills = skills.filter((s) => s.category === "language");
  const frameworkSkills = skills.filter((s) => s.category === "framework");

  const handleAddLanguage = () => {
    if (newLanguage.trim()) {
      onAddSkill("language", newLanguage.trim());
      setNewLanguage("");
    }
  };

  const handleAddFramework = () => {
    if (newFramework.trim()) {
      onAddSkill("framework", newFramework.trim());
      setNewFramework("");
    }
  };

  const handleDomainToggle = (domain: string) => {
    const existingSkill = skills.find(
      (s) => s.category === "domain" && s.skill_name === domain
    );
    
    if (existingSkill) {
      onRemoveSkill(existingSkill.id);
      setSelectedDomains(selectedDomains.filter((d) => d !== domain));
    } else {
      onAddSkill("domain", domain);
      setSelectedDomains([...selectedDomains, domain]);
    }
  };

  return (
    <div className="space-y-8">
      {/* Programming Languages */}
      <div className="space-y-4">
        <Label>程式語言</Label>
        <div className="flex flex-wrap gap-2">
          {languageSkills.map((skill) => (
            <Badge
              key={skill.id}
              variant="secondary"
              className="flex items-center gap-1"
            >
              {skill.skill_name}
              <button
                type="button"
                onClick={() => onRemoveSkill(skill.id)}
                className="ml-1 hover:text-red-500"
              >
                <X size={14} />
              </button>
            </Badge>
          ))}
          <div className="flex items-center gap-2">
            <Input
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              placeholder="新增語言"
              className="w-32 h-8"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddLanguage();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddLanguage}
            >
              <Plus size={14} />
            </Button>
          </div>
        </div>
      </div>

      {/* Frameworks / Tools */}
      <div className="space-y-4">
        <Label>框架 / 工具</Label>
        <div className="flex flex-wrap gap-2">
          {frameworkSkills.map((skill) => (
            <Badge
              key={skill.id}
              variant="secondary"
              className="flex items-center gap-1"
            >
              {skill.skill_name}
              <button
                type="button"
                onClick={() => onRemoveSkill(skill.id)}
                className="ml-1 hover:text-red-500"
              >
                <X size={14} />
              </button>
            </Badge>
          ))}
          <div className="flex items-center gap-2">
            <Input
              value={newFramework}
              onChange={(e) => setNewFramework(e.target.value)}
              placeholder="新增框架"
              className="w-32 h-8"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddFramework();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddFramework}
            >
              <Plus size={14} />
            </Button>
          </div>
        </div>
      </div>

      {/* Domain Expertise */}
      <div className="space-y-4">
        <Label>專長領域</Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {domainOptions.map((domain) => {
            const isChecked = skills.some(
              (s) => s.category === "domain" && s.skill_name === domain
            );
            return (
              <label
                key={domain}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => handleDomainToggle(domain)}
                />
                <span className="text-sm">{domain}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Experience Level */}
      <div className="space-y-2">
        <Label>經驗年資</Label>
        <Select
          value={experienceLevel || "less_than_1"}
          onValueChange={(v) => onUpdateExperience(v as ExperienceLevel)}
        >
          <SelectTrigger className="w-48">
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
