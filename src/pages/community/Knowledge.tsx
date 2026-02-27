import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CommunityLayout } from "@/components/community/CommunityLayout";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Search, ChevronRight, ThumbsUp, ThumbsDown, ArrowLeft, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KnowledgeArticle, KnowledgeCategory } from "@/types/community";
import { knowledgeCategoryLabels } from "@/types/community";
import { useToast } from "@/hooks/use-toast";

const categories: KnowledgeCategory[] = ["入門指南", "發案流程", "接案流程", "金流相關", "爭議處理", "帳號設定"];

export default function CommunityKnowledge() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();

  const { user, isLoading: authLoading } = useAuth(true);
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategory | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [userFeedback, setUserFeedback] = useState<boolean | null>(null);

  // Load article from URL
  useEffect(() => {
    const slug = searchParams.get("article");
    if (slug && articles.length > 0) {
      const article = articles.find(a => a.slug === slug);
      if (article) {
        setSelectedArticle(article);
      }
    }
  }, [searchParams, articles]);

  useEffect(() => {
    async function fetchArticles() {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("knowledge_articles")
          .select("*")
          .eq("is_published", true)
          .order("order_index");
        
        if (error) throw error;
        setArticles(data || []);
      } catch (error) {
        console.error("Error fetching articles:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchArticles();
  }, [supabase]); // 將 supabase 加入 dependency array

  // Check user feedback when article changes
  useEffect(() => {
    async function checkFeedback() {
      if (!user || !selectedArticle) return;
      
      const { data } = await supabase
        .from("knowledge_article_feedback")
        .select("is_helpful")
        .eq("user_id", user.id)
        .eq("article_id", selectedArticle.id)
        .maybeSingle();
      
      setUserFeedback(data?.is_helpful ?? null);
    }

    checkFeedback();
  }, [user, selectedArticle, supabase]); // 將 supabase 加入 dependency array

  const handleArticleClick = (article: KnowledgeArticle) => {
    setSelectedArticle(article);
    setSearchParams({ article: article.slug });
  };

  const handleBack = () => {
    setSelectedArticle(null);
    setSearchParams({});
  };

  const handleFeedback = async (isHelpful: boolean) => {
    if (!user || !selectedArticle) return;

    try {
      await supabase
        .from("knowledge_article_feedback")
        .upsert({
          user_id: user.id,
          article_id: selectedArticle.id,
          is_helpful: isHelpful,
        });

      setUserFeedback(isHelpful);
      toast({
        title: "感謝你的回饋！",
        description: isHelpful ? "很高興這篇文章對你有幫助" : "我們會努力改進內容",
      });
    } catch (error) {
      console.error("Error submitting feedback:", error);
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchesSearch = searchQuery === "" || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedArticles = categories.reduce((acc, cat) => {
    acc[cat] = filteredArticles.filter(a => a.category === cat);
    return acc;
  }, {} as Record<KnowledgeCategory, KnowledgeArticle[]>);

  if (authLoading || isLoading) {
    return (
      <CommunityLayout title="知識庫" description="找到你需要的答案">
        <div className="space-y-6">
          <Skeleton className="h-12 w-full" />
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className="h-8 w-20" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      </CommunityLayout>
    );
  }

  // Article Detail View
  if (selectedArticle) {
    const relatedArticles = articles
      .filter(a => a.category === selectedArticle.category && a.id !== selectedArticle.id)
      .slice(0, 3);

    return (
      <CommunityLayout title="知識庫" description="找到你需要的答案">
        <div className="max-w-3xl mx-auto">
          <Button variant="ghost" onClick={handleBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回知識庫
          </Button>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary">{knowledgeCategoryLabels[selectedArticle.category]}</Badge>
                <h1 className="text-2xl font-bold text-foreground">{selectedArticle.title}</h1>
              </div>

              <div className="prose prose-sm max-w-none">
                {selectedArticle.content.split('\n').map((line, i) => {
                  if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-lg font-semibold mt-6 mb-3">{line.replace('## ', '')}</h2>;
                  }
                  if (line.startsWith('- ')) {
                    return <li key={i} className="ml-4 text-muted-foreground">{line.replace('- ', '')}</li>;
                  }
                  if (line.match(/^\d+\./)) {
                    return <li key={i} className="ml-4 text-muted-foreground">{line}</li>;
                  }
                  if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-semibold">{line.replace(/\*\*/g, '')}</p>;
                  }
                  if (line.trim() === '') {
                    return <br key={i} />;
                  }
                  return <p key={i} className="text-muted-foreground">{line}</p>;
                })}
              </div>

              {relatedArticles.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground">相關文章</h3>
                    <ul className="space-y-2">
                      {relatedArticles.map(article => (
                        <li key={article.id}>
                          <button
                            onClick={() => handleArticleClick(article)}
                            className="text-primary hover:underline text-left"
                          >
                            • {article.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              <Separator />

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">這篇文章有幫助嗎？</p>
                <div className="flex gap-3">
                  <Button
                    variant={userFeedback === true ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFeedback(true)}
                  >
                    <ThumbsUp className="w-4 h-4 mr-2" />
                    有幫助
                  </Button>
                  <Button
                    variant={userFeedback === false ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFeedback(false)}
                  >
                    <ThumbsDown className="w-4 h-4 mr-2" />
                    沒有幫助
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </CommunityLayout>
    );
  }

  // Article List View
  return (
    <CommunityLayout title="" description="">
      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="搜尋你的問題..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Button
          variant={!selectedCategory ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedCategory(null)}
        >
          全部
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(cat)}
          >
            {knowledgeCategoryLabels[cat]}
          </Button>
        ))}
      </div>

      {/* Articles by Category */}
      <div className="space-y-8">
        {categories.map((cat) => {
          const catArticles = groupedArticles[cat];
          if (catArticles.length === 0) return null;

          return (
            <div key={cat}>
              <h2 className="text-lg font-semibold mb-4">{knowledgeCategoryLabels[cat]}</h2>
              <Card>
                <CardContent className="p-0 divide-y divide-border">
                  {catArticles.slice(0, 3).map((article) => (
                    <button
                      key={article.id}
                      onClick={() => handleArticleClick(article)}
                      className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
                    >
                      <span className="text-foreground">{article.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </button>
                  ))}
                  {catArticles.length > 3 && (
                    <button
                      onClick={() => setSelectedCategory(cat)}
                      className="w-full p-4 text-primary text-sm hover:bg-muted/50 transition-colors"
                    >
                      查看更多
                    </button>
                  )}
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {filteredArticles.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          找不到符合條件的文章
        </div>
      )}

      {/* Contact Support */}
      <Card className="mt-8">
        <CardContent className="p-6 text-center space-y-4">
          <MessageCircle className="w-10 h-10 text-muted-foreground mx-auto" />
          <div>
            <h3 className="font-semibold text-foreground">找不到答案？</h3>
            <p className="text-sm text-muted-foreground">我們的客服團隊隨時為你服務</p>
          </div>
          <Button>聯絡客服</Button>
        </CardContent>
      </Card>
    </CommunityLayout>
  );
}