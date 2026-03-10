import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  projectCategoryOptions,
  roleFilterOptions,
  rankThresholdOptions,
  roomStatusFilterOptions,
  sortOptions,
} from "@/types/lobby";

interface LobbyFilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryChange: (value: string) => void;
  roleFilter: string;
  onRoleChange: (value: string) => void;
  rankFilter: string;
  onRankChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  sortValue: string;
  onSortChange: (value: string) => void;
}

export function LobbyFilterBar({
  searchValue,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  roleFilter,
  onRoleChange,
  rankFilter,
  onRankChange,
  statusFilter,
  onStatusChange,
  sortValue,
  onSortChange,
}: LobbyFilterBarProps) {
  return (
    <div className="bg-background border-b border-gray-200">
      <div className="container-tight py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <Select value={categoryFilter} onValueChange={onCategoryChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="案件類型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部類型</SelectItem>
                {projectCategoryOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={roleFilter} onValueChange={onRoleChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="缺口角色" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部角色</SelectItem>
                {roleFilterOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={rankFilter} onValueChange={onRankChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="牌位門檻" />
              </SelectTrigger>
              <SelectContent>
                {rankThresholdOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={onStatusChange}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="房間狀態" />
              </SelectTrigger>
              <SelectContent>
                {roomStatusFilterOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortValue} onValueChange={onSortChange}>
              <SelectTrigger className="w-[140px]">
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
          </div>

          {/* Search */}
          <div className="relative w-full lg:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="搜尋房間..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
