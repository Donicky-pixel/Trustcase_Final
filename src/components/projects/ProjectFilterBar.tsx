import { useState } from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import type { ProjectFilters, ProjectCategory, BudgetRange, ProjectType } from "@/types/projects";
<<<<<<< HEAD
import { budgetRangeLabels } from "@/types/projects";

/** 對齊後端 project_type enum 的案件類型選項 */
const categoryFilterLabels: Record<string, string> = {
  web_development: "網站開發",
  app_development: "APP 開發",
  ui_ux_design: "UI/UX 設計",
  sql_design: "資料庫設計",
  devops: "DevOps",
  ai_ml: "AI/ML",
  other: "其他",
};
=======
import { projectCategoryLabels, budgetRangeLabels, projectTypeLabels } from "@/types/projects";
>>>>>>> origin/trustcase_dev_v2
import { cn } from "@/lib/utils";

interface ProjectFilterBarProps {
  filters: ProjectFilters;
  onFiltersChange: (filters: ProjectFilters) => void;
  availableSkills?: string[];
}

const sortOptions = [
  { value: "recommended", label: "推薦排序" },
  { value: "newest", label: "最新發布" },
  { value: "budget_high", label: "預算高到低" },
  { value: "deadline_soon", label: "即將截止" },
];

const deadlineOptions = [
  { value: 0, label: "全部" },
  { value: 7, label: "7天內" },
  { value: 14, label: "14天內" },
  { value: 30, label: "30天內" },
];

export function ProjectFilterBar({
  filters,
  onFiltersChange,
  availableSkills = ["React", "Vue", "Node.js", "Python", "TypeScript", "PostgreSQL", "MongoDB", "AWS", "Docker", "Figma"],
}: ProjectFilterBarProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "");

  const handleSearch = () => {
    onFiltersChange({ ...filters, search: searchValue || undefined });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const updateFilter = <K extends keyof ProjectFilters>(
    key: K,
    value: ProjectFilters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilter = (key: keyof ProjectFilters) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    onFiltersChange(newFilters);
  };

  const clearAllFilters = () => {
    onFiltersChange({});
    setSearchValue("");
  };

  // 🛠️ 最簡單且唯一的狀態更新函數
  const handleSkillToggle = (skill: string) => {
    const currentSkills = filters.skills || [];
    const isSelected = currentSkills.includes(skill);

    const newSkills = isSelected
      ? currentSkills.filter((s) => s !== skill)
      : [...currentSkills, skill];

    updateFilter("skills", newSkills.length > 0 ? newSkills : undefined);
  };

  const hasActiveFilters = Boolean(
    filters.category ||
    filters.budget_range ||
    (filters.skills && filters.skills.length > 0) ||
<<<<<<< HEAD
=======
    filters.project_type ||
>>>>>>> origin/trustcase_dev_v2
    filters.deadline_days ||
    filters.search
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* 1. 案件類型 */}
        <Select
          value={filters.category || ""}
          onValueChange={(val) => val ? updateFilter("category", val as ProjectCategory) : clearFilter("category")}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="案件類型" />
          </SelectTrigger>
          <SelectContent>
<<<<<<< HEAD
            {Object.entries(categoryFilterLabels).map(([value, label]) => (
=======
            {Object.entries(projectCategoryLabels).map(([value, label]) => (
>>>>>>> origin/trustcase_dev_v2
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 2. 預算範圍 */}
        <Select
          value={filters.budget_range || ""}
          onValueChange={(val) => val ? updateFilter("budget_range", val as BudgetRange) : clearFilter("budget_range")}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="預算範圍" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(budgetRangeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
<<<<<<< HEAD
            <SelectItem value="negotiable">待議</SelectItem>
=======
>>>>>>> origin/trustcase_dev_v2
          </SelectContent>
        </Select>

        {/* 3. 技能選取 - 修正點：移除外層 div 的所有點擊事件 */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10">
              技能
              {filters.skills && filters.skills.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">{filters.skills.length}</Badge>
              )}
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </PopoverTrigger>
<<<<<<< HEAD
          <PopoverContent className="w-[50vw] max-w-[600px] p-4" align="start">
            <div className="grid grid-cols-4 gap-2 max-h-[300px] overflow-y-auto">
=======
          <PopoverContent className="w-64 p-3" align="start">
            <div className="grid grid-cols-2 gap-2">
>>>>>>> origin/trustcase_dev_v2
              {availableSkills.map((skill) => {
                const isChecked = !!filters.skills?.includes(skill);
                const skillId = `skill-${skill}`;
                return (
                  <div key={skill} className="flex items-center space-x-2 py-1">
                    <Checkbox
                      id={skillId}
                      checked={isChecked}
                      onCheckedChange={() => handleSkillToggle(skill)}
                    />
                    <label
                      htmlFor={skillId}
                      className="text-sm font-medium leading-none cursor-pointer select-none text-gray-700"
                    >
                      {skill}
                    </label>
                  </div>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

<<<<<<< HEAD
        {/* 4. 排序 */}
=======
        {/* 4. 案件性質 */}
        <Select
          value={filters.project_type || ""}
          onValueChange={(val) => val ? updateFilter("project_type", val as ProjectType) : clearFilter("project_type")}
        >
          <SelectTrigger className="w-[110px]">
            <SelectValue placeholder="案件性質" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(projectTypeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 5. 排序 */}
>>>>>>> origin/trustcase_dev_v2
        <Select
          value={filters.sort_by || "recommended"}
          onValueChange={(val) => updateFilter("sort_by", val as ProjectFilters["sort_by"])}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="排序" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 6. 搜尋框 */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="搜尋案件..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-9 w-[200px]"
            />
          </div>
          <Button onClick={handleSearch}>搜尋</Button>
        </div>
      </div>

      {/* 已選擇標籤 */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-1 animate-in fade-in">
          <span className="text-sm text-gray-500 font-medium">已選擇：</span>

          {filters.category && (
            <Badge variant="secondary" className="bg-primary-50 text-primary-700 border-primary-100 gap-1 pr-1.5">
<<<<<<< HEAD
              {categoryFilterLabels[filters.category] || filters.category}
=======
              {projectCategoryLabels[filters.category]}
>>>>>>> origin/trustcase_dev_v2
              <X className="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100" onClick={() => clearFilter("category")} />
            </Badge>
          )}

          {filters.budget_range && (
            <Badge variant="secondary" className="bg-primary-50 text-primary-700 border-primary-100 gap-1 pr-1.5">
<<<<<<< HEAD
              預算 {filters.budget_range === "negotiable" as any ? "待議" : budgetRangeLabels[filters.budget_range]}
=======
              預算 {budgetRangeLabels[filters.budget_range]}
>>>>>>> origin/trustcase_dev_v2
              <X className="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100" onClick={() => clearFilter("budget_range")} />
            </Badge>
          )}

          {filters.skills?.map((skill) => (
            <Badge key={skill} variant="secondary" className="bg-primary-50 text-primary-700 border-primary-100 gap-1 pr-1.5">
              {skill}
              <X className="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100" onClick={() => handleSkillToggle(skill)} />
            </Badge>
          ))}

<<<<<<< HEAD
=======
          {filters.project_type && (
            <Badge variant="secondary" className="bg-primary-50 text-primary-700 border-primary-100 gap-1 pr-1.5">
              {projectTypeLabels[filters.project_type]}
              <X className="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100" onClick={() => clearFilter("project_type")} />
            </Badge>
          )}

>>>>>>> origin/trustcase_dev_v2
          {filters.search && (
            <Badge variant="secondary" className="bg-primary-50 text-primary-700 border-primary-100 gap-1 pr-1.5">
              搜尋: {filters.search}
              <X className="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100" onClick={() => { clearFilter("search"); setSearchValue(""); }} />
            </Badge>
          )}

          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-gray-500 text-xs h-7 hover:bg-gray-100">
            清除全部
          </Button>
        </div>
      )}
    </div>
  );
}
