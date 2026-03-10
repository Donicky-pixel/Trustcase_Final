import { Skeleton } from "@/components/ui/skeleton";

interface CardSkeletonProps {
  type?: "project" | "talent";
}

export function CardSkeleton({ type = "project" }: CardSkeletonProps) {
  if (type === "talent") {
    return (
      <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100 flex flex-col items-center">
        <Skeleton className="w-16 h-16 rounded-full mb-4" />
        <Skeleton className="w-16 h-5 mb-3" />
        <Skeleton className="w-32 h-6 mb-1" />
        <Skeleton className="w-24 h-4 mb-4" />
        <div className="grid grid-cols-2 gap-2 w-full mb-4">
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
        </div>
        <div className="flex gap-2 mb-4">
          <Skeleton className="w-16 h-6" />
          <Skeleton className="w-16 h-6" />
          <Skeleton className="w-16 h-6" />
        </div>
        <Skeleton className="w-full h-10" />
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <Skeleton className="w-16 h-6" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
      <Skeleton className="w-3/4 h-6 mb-2" />
      <Skeleton className="w-1/2 h-4 mb-3" />
      <Skeleton className="w-full h-4 mb-1" />
      <Skeleton className="w-2/3 h-4 mb-4" />
      <div className="space-y-2 mb-4">
        <Skeleton className="w-1/2 h-4" />
        <Skeleton className="w-1/3 h-4" />
      </div>
      <div className="flex gap-2 mb-4">
        <Skeleton className="w-16 h-6" />
        <Skeleton className="w-16 h-6" />
        <Skeleton className="w-16 h-6" />
      </div>
      <Skeleton className="w-full h-10" />
    </div>
  );
}

interface CardGridSkeletonProps {
  count?: number;
  type?: "project" | "talent";
}

export function CardGridSkeleton({ count = 6, type = "project" }: CardGridSkeletonProps) {
  return (
    <div className={`grid gap-6 ${type === "talent" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"}`}>
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} type={type} />
      ))}
    </div>
  );
}
