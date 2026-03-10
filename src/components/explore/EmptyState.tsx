import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  onClearFilters?: () => void;
}

export function EmptyState({
  title = "找不到符合條件的結果",
  description = "試著調整篩選條件",
  onClearFilters,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-h4 text-gray-900 mb-2">{title}</h3>
      <p className="text-body text-gray-500 mb-6 max-w-sm">{description}</p>
      {onClearFilters && (
        <Button variant="outline" onClick={onClearFilters}>
          清除所有篩選
        </Button>
      )}
    </div>
  );
}
