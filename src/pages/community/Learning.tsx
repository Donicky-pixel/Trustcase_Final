import { useState, useEffect } from "react";
import { CommunityLayout } from "@/components/community/CommunityLayout";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Star, Clock, BookOpen, Video, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LearningResource, LearningCategory } from "@/types/community";
import { learningCategoryLabels } from "@/types/community";

const categories: (LearningCategory | "all")[] = ["all", "技術", "溝通", "接案技巧", "財務管理"];

const contentTypeIcons: Record<string, React.ReactNode> = {
  article: <BookOpen className="w-4 h-4" />,
  video: <Video className="w-4 h-4" />,
  course: <GraduationCap className="w-4 h-4" />,
};

export default function CommunityLearning() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();

  const { isLoading: authLoading } = useAuth(true);
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<LearningCategory | "all">("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchResources() {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("learning_resources")
          .select("*")
          .eq("is_published", true)
          .order("is_featured", { ascending: false })
          .order("order_index");
        
        if (error) throw error;
        setResources(data || []);
      } catch (error) {
        console.error("Error fetching resources:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchResources();
  }, [supabase]); // 將 supabase 加入 dependency array

  const filteredResources = selectedCategory === "all" 
    ? resources 
    : resources.filter(r => r.category === selectedCategory);

  const featuredResources = filteredResources.filter(r => r.is_featured);
  const regularResources = filteredResources.filter(r => !r.is_featured);

  if (authLoading || isLoading) {
    return (
      <CommunityLayout title="學習資源" description="探索對你有幫助的學習內容">
        <div className="space-y-6">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(i => (
              <Skeleton key={i} className="h-9 w-20" />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </CommunityLayout>
    );
  }

  return (
    <CommunityLayout title="" description="">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(cat)}
          >
            {cat === "all" ? "全部" : learningCategoryLabels[cat]}
          </Button>
        ))}
      </div>

      {/* Featured Resources */}
      {featuredResources.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">精選課程</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featuredResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </div>
      )}

      {/* Regular Resources */}
      {regularResources.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">更多資源</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {regularResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </div>
      )}

      {filteredResources.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          目前沒有符合條件的學習資源
        </div>
      )}
    </CommunityLayout>
  );
}

function ResourceCard({ resource }: { resource: LearningResource }) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {/* Thumbnail */}
      <div className="aspect-video bg-muted flex items-center justify-center">
        {resource.thumbnail_url ? (
          <img 
            src={resource.thumbnail_url} 
            alt={resource.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-muted-foreground">
            {contentTypeIcons[resource.content_type]}
          </div>
        )}
      </div>
      
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-foreground line-clamp-2">
            {resource.title}
          </h3>
          <Badge variant="secondary" className="flex-shrink-0">
            {learningCategoryLabels[resource.category]}
          </Badge>
        </div>
        
        {resource.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {resource.description}
          </p>
        )}
        
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {resource.view_count.toLocaleString()}
            </span>
            {resource.rating && resource.rating > 0 && (
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                {resource.rating.toFixed(1)}
              </span>
            )}
          </div>
          {resource.duration_minutes && (
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {resource.duration_minutes} 分鐘
            </span>
          )}
        </div>
        
        <Button className="w-full" size="sm">
          開始學習
        </Button>
      </CardContent>
    </Card>
  );
}