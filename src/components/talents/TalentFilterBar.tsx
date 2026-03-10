import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { Label } from "@/components/ui/label";

interface FilterOption {
  value: string;
  label: string;
}

interface TalentFilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  sortOptions: FilterOption[];
  sortValue: string;
  onSortChange: (value: string) => void;
  roleOptions: FilterOption[];
  roleValue: string;
  onRoleChange: (value: string) => void;
  rankOptions: FilterOption[];
  rankValue: string;
  onRankChange: (value: string) => void;
  availabilityValue: string;
  onAvailabilityChange: (value: string) => void;
  skillOptions: FilterOption[];
  selectedSkills: string[];
  onSkillsChange: (skills: string[]) => void;
  activeFiltersCount: number;
  onClearFilters: () => void;
}

export function TalentFilterBar({
  searchValue,
  onSearchChange,
  sortOptions,
  sortValue,
  onSortChange,
  roleOptions,
  roleValue,
  onRoleChange,
  rankOptions,
  rankValue,
  onRankChange,
  availabilityValue,
  onAvailabilityChange,
  skillOptions,
  selectedSkills,
  onSkillsChange,
  activeFiltersCount,
  onClearFilters,
}: TalentFilterBarProps) {
  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      onSkillsChange(selectedSkills.filter((s) => s !== skill));
    } else {
      onSkillsChange([...selectedSkills, skill]);
    }
  };

  return (
    <div className="bg-background border-b border-gray-200 sticky top-0 z-10">
      <div className="container-tight py-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="搜尋人才姓名或技能..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {/* Role Filter */}
            <Select value={roleValue} onValueChange={onRoleChange}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="專業角色" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部角色</SelectItem>
                {roleOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Rank Filter */}
            <Select value={rankValue} onValueChange={onRankChange}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="牌位等級" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部牌位</SelectItem>
                {rankOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Availability Filter */}
            <Select value={availabilityValue} onValueChange={onAvailabilityChange}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="可用狀態" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="available">目前可接案</SelectItem>
                <SelectItem value="busy">目前忙碌</SelectItem>
              </SelectContent>
            </Select>

            {/* Skills Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  技能
                  {selectedSkills.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {selectedSkills.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64" align="end">
                <div className="space-y-3">
                  <p className="text-body-sm font-medium">技能篩選</p>
                  <div className="grid grid-cols-2 gap-2">
                    {skillOptions.map((skill) => (
                      <div key={skill.value} className="flex items-center gap-2">
                        <Checkbox
                          id={skill.value}
                          checked={selectedSkills.includes(skill.value)}
                          onCheckedChange={() => toggleSkill(skill.value)}
                        />
                        <Label
                          htmlFor={skill.value}
                          className="text-body-sm cursor-pointer"
                        >
                          {skill.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Sort */}
            <Select value={sortValue} onValueChange={onSortChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="排序" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={onClearFilters}>
                <X className="w-4 h-4 mr-1" />
                清除篩選 ({activeFiltersCount})
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
