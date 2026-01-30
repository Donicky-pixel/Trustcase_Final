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
import { projectCategoryLabels, budgetRangeLabels, projectTypeLabels } from "@/types/projects";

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
    if (e.key === "Enter") {
      handleSearch();
    }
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

  const toggleSkill = (skill: string) => {
    const currentSkills = filters.skills || [];
    const newSkills = currentSkills.includes(skill)
      ? currentSkills.filter((s) => s !== skill)
      : [...currentSkills, skill];
    updateFilter("skills", newSkills.length > 0 ? newSkills : undefined);
  };

  // Check if any filters are active
  const hasActiveFilters = Boolean(
    filters.category ||
    filters.budget_range ||
    (filters.skills && filters.skills.length > 0) ||
    filters.project_type ||
    filters.deadline_days ||
    filters.search
  );

  return (
    <div className="space-y-4">
      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category */}
        <Select
          value={filters.category || ""}
          onValueChange={(val) =>
            val ? updateFilter("category", val as ProjectCategory) : clearFilter("category")
          }
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="案件類型" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(projectCategoryLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Budget */}
        <Select
          value={filters.budget_range || ""}
          onValueChange={(val) =>
            val ? updateFilter("budget_range", val as BudgetRange) : clearFilter("budget_range")
          }
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="預算範圍" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(budgetRangeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Skills Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10">
              技能
              {filters.skills && filters.skills.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {filters.skills.length}
                </Badge>
              )}
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="grid grid-cols-2 gap-2">
              {availableSkills.map((skill) => (
                <label
                  key={skill}
                  className="flex items-center gap-2 text-sm cursor-pointer"
                >
                  <Checkbox
                    checked={filters.skills?.includes(skill)}
                    onCheckedChange={() => toggleSkill(skill)}
                  />
                  {skill}
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Project Type */}
        <Select
          value={filters.project_type || ""}
          onValueChange={(val) =>
            val ? updateFilter("project_type", val as ProjectType) : clearFilter("project_type")
          }
        >
          <SelectTrigger className="w-[100px]">
            <SelectValue placeholder="案件性質" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(projectTypeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select
          value={filters.sort_by || "recommended"}
          onValueChange={(val) =>
            updateFilter("sort_by", val as ProjectFilters["sort_by"])
          }
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="排序" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Search */}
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

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">已選擇：</span>
          
          {filters.category && (
            <Badge variant="secondary" className="gap-1">
              {projectCategoryLabels[filters.category]}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => clearFilter("category")}
              />
            </Badge>
          )}
          
          {filters.budget_range && (
            <Badge variant="secondary" className="gap-1">
              預算 {budgetRangeLabels[filters.budget_range]}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => clearFilter("budget_range")}
              />
            </Badge>
          )}
          
          {filters.skills?.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1">
              {skill}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => toggleSkill(skill)}
              />
            </Badge>
          ))}
          
          {filters.project_type && (
            <Badge variant="secondary" className="gap-1">
              {projectTypeLabels[filters.project_type]}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => clearFilter("project_type")}
              />
            </Badge>
          )}
          
          {filters.search && (
            <Badge variant="secondary" className="gap-1">
              搜尋: {filters.search}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => {
                  clearFilter("search");
                  setSearchValue("");
                }}
              />
            </Badge>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-gray-500"
          >
            清除全部
          </Button>
        </div>
      )}
    </div>
  );
}
