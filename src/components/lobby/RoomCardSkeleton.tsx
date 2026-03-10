import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function RoomCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <Skeleton className="w-3/4 h-6 mb-2" />
            <Skeleton className="w-1/2 h-4" />
          </div>
          <Skeleton className="w-16 h-6" />
        </div>

        {/* Owner */}
        <Skeleton className="w-2/3 h-4 mb-4" />

        {/* Roles */}
        <Skeleton className="w-1/4 h-4 mb-2" />
        <div className="flex gap-2 mb-4">
          <Skeleton className="w-20 h-8 rounded-full" />
          <Skeleton className="w-20 h-8 rounded-full" />
          <Skeleton className="w-20 h-8 rounded-full" />
        </div>

        {/* Profit */}
        <Skeleton className="w-full h-4 mb-4" />

        {/* Requirements */}
        <Skeleton className="w-1/2 h-4 mb-4" />

        {/* Buttons */}
        <div className="flex gap-2">
          <Skeleton className="flex-1 h-10" />
          <Skeleton className="flex-1 h-10" />
        </div>
      </CardContent>
    </Card>
  );
}
