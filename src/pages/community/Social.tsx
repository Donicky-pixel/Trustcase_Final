import { useState, useEffect } from "react";
import { CommunityLayout } from "@/components/community/CommunityLayout";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Calendar, Users } from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { socialLinks } from "@/types/community";
import type { CommunityEvent } from "@/types/community";

export default function CommunitySocial() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();
  const { isLoading: authLoading } = useAuth(true);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("community_events")
          .select("*")
          .eq("is_published", true)
          .gte("event_date", new Date().toISOString())
          .order("event_date");
        if (error) throw error;
        setEvents(data || []);
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchEvents();
  }, [supabase]); // 將 supabase 加入 dependency array

  if (authLoading || isLoading) {
    return (
      <CommunityLayout title="加入 TrustCase 社群" description="與其他接案者交流，分享經驗">
        <div className="space-y-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </CommunityLayout>
    );
  }

  return (
    <CommunityLayout title="" description="">
      {/* Official Communities */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">官方社群</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {socialLinks.map((link) => (
            <Card key={link.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{link.icon}</span>
                    <div>
                      <h3 className="font-semibold text-foreground">{link.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        成員：{link.memberCount}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  {link.description}
                </p>

                <Button className="w-full" asChild>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.buttonText}
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Community Events */}
      <section>
        <h2 className="text-lg font-semibold mb-4">社群活動</h2>
        {events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-semibold text-foreground">
                          🎉 {event.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(event.event_date), "yyyy-MM-dd HH:mm", { locale: zhTW })}
                        </p>
                        {event.description && (
                          <p className="text-sm text-muted-foreground">
                            主題：{event.description}
                          </p>
                        )}
                        {event.max_participants && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {event.current_participants} / {event.max_participants} 人報名
                          </p>
                        )}
                      </div>
                    </div>
                    <Button size="sm">
                      報名參加
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              目前沒有即將舉辦的活動
            </CardContent>
          </Card>
        )}
      </section>
    </CommunityLayout>
  );
}