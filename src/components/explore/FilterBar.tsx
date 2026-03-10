import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterBarProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  sortOptions: FilterOption[];
  sortValue: string;
  onSortChange: (value: string) => void;
  categoryOptions?: FilterOption[];
  categoryValue?: string;
  onCategoryChange?: (value: string) => void;
  budgetOptions?: FilterOption[];
  budgetValue?: string;
  onBudgetChange?: (value: string) => void;
  skillOptions?: FilterOption[];
  selectedSkills?: string[];
  onSkillsChange?: (skills: string[]) => void;
  activeFiltersCount?: number;
  onClearFilters?: () => void;
}

export function FilterBar({
  searchPlaceholder = "搜尋...",
  searchValue,
  onSearchChange,
  sortOptions,
  sortValue,
  onSortChange,
  categoryOptions,
  categoryValue,
  onCategoryChange,
  budgetOptions,
  budgetValue,
  onBudgetChange,
  skillOptions,
  selectedSkills = [],
  onSkillsChange,
  activeFiltersCount = 0,
  onClearFilters,
}: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSkillToggle = (skill: string) => {
    if (!onSkillsChange) return;
    if (selectedSkills.includes(skill)) {
      onSkillsChange(selectedSkills.filter((s) => s !== skill));
    } else {
      onSkillsChange([...selectedSkills, skill]);
    }
  };

  return (
    <div className="sticky top-20 z-40 bg-background/95 backdrop-blur-sm border-b border-gray-200 py-4">
      <div className="container-tight">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 h-11"
            />
          </div>

          {/* Sort & Filter Controls */}
          <div className="flex gap-3">
            {/* Sort */}
            <Select value={sortValue} onValueChange={onSortChange}>
              <SelectTrigger className="w-40 h-11">
                <SelectValue placeholder="排序方式" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Category (Desktop) */}
            {categoryOptions && onCategoryChange && (
              <Select value={categoryValue} onValueChange={onCategoryChange}>
                <SelectTrigger className="w-36 h-11 hidden lg:flex">
                  <SelectValue placeholder="案件類型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部類型</SelectItem>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Budget (Desktop) */}
            {budgetOptions && onBudgetChange && (
              <Select value={budgetValue} onValueChange={onBudgetChange}>
                <SelectTrigger className="w-32 h-11 hidden lg:flex">
                  <SelectValue placeholder="預算" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部預算</SelectItem>
                  {budgetOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Mobile Filter Button */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-11 lg:hidden relative">
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  篩選
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary-600 text-primary-foreground text-caption rounded-full flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>篩選條件</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-6">
                  {categoryOptions && onCategoryChange && (
                    <div>
                      <label className="text-body-sm font-medium text-gray-900 mb-2 block">
                        案件類型
                      </label>
                      <Select value={categoryValue} onValueChange={onCategoryChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="選擇類型" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">全部類型</SelectItem>
                          {categoryOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {budgetOptions && onBudgetChange && (
                    <div>
                      <label className="text-body-sm font-medium text-gray-900 mb-2 block">
                        預算範圍
                      </label>
                      <Select value={budgetValue} onValueChange={onBudgetChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="選擇預算" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">全部預算</SelectItem>
                          {budgetOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {skillOptions && onSkillsChange && (
                    <div>
                      <label className="text-body-sm font-medium text-gray-900 mb-2 block">
                        技能要求
                      </label>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {skillOptions.map((skill) => (
                          <label
                            key={skill.value}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <Checkbox
                              checked={selectedSkills.includes(skill.value)}
                              onCheckedChange={() => handleSkillToggle(skill.value)}
                            />
                            <span className="text-body-sm">{skill.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeFiltersCount > 0 && onClearFilters && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        onClearFilters();
                        setIsOpen(false);
                      }}
                      className="w-full"
                    >
                      清除全部篩選
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Active Filters */}
        {(selectedSkills.length > 0 || (categoryValue && categoryValue !== "all") || (budgetValue && budgetValue !== "all")) && (
          <div className="flex flex-wrap gap-2 mt-4">
            {selectedSkills.map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="cursor-pointer hover:bg-gray-200"
                onClick={() => handleSkillToggle(skill)}
              >
                {skill}
                <X className="w-3 h-3 ml-1" />
              </Badge>
            ))}
            {onClearFilters && (
              <button
                onClick={onClearFilters}
                className="text-caption text-primary-600 hover:underline"
              >
                清除全部
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
