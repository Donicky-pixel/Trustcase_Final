import { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Trophy } from "lucide-react";

interface LeaderboardLayoutProps {
  children: ReactNode;
}

export function LeaderboardLayout({ children }: LeaderboardLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20">
        {/* Page Header */}
        <div className="bg-gradient-to-b from-primary/10 to-background py-12">
          <div className="container-tight text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
              <Trophy className="h-4 w-4" />
              <span className="text-sm font-medium">排行榜</span>
            </div>
            <h1 className="text-h1 text-foreground mb-2">排行榜</h1>
            <p className="text-body-lg text-muted-foreground">
              TrustCase 頂尖人才殿堂
            </p>
          </div>
        </div>
        {children}
      </main>
      <Footer />
    </div>
  );
}
