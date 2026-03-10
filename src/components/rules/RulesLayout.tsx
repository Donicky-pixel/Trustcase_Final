import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { cn } from "@/lib/utils";
import { ChevronDown, FileText, Shield, Wallet, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface RulesLayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: "/rules/terms", label: "使用條款", icon: FileText },
  { path: "/rules/privacy", label: "隱私權政策", icon: Shield },
  { path: "/rules/escrow-policy", label: "託管與退款政策", icon: Wallet },
  { path: "/rules/anti-cheat", label: "反作弊政策", icon: AlertTriangle },
];

export function RulesLayout({ children }: RulesLayoutProps) {
  const location = useLocation();
  const currentItem = navItems.find((item) => item.path === location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20">
        <div className="container-tight py-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Mobile Navigation */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      {currentItem && <currentItem.icon className="h-4 w-4" />}
                      {currentItem?.label || "選擇頁面"}
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)]">
                  {navItems.map((item) => (
                    <DropdownMenuItem key={item.path} asChild>
                      <Link
                        to={item.path}
                        className={cn(
                          "flex items-center gap-2 w-full",
                          location.pathname === item.path && "text-primary font-medium"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Desktop Side Navigation */}
            <aside className="hidden md:block w-60 flex-shrink-0">
              <nav className="sticky top-24 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors",
                      location.pathname === item.path
                        ? "bg-primary/10 text-primary font-medium border-l-4 border-primary"
                        : "text-muted-foreground hover:text-primary hover:bg-muted/50"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </aside>

            {/* Content Area */}
            <div className="flex-1 min-w-0">
              <article className="prose prose-gray max-w-none">
                {children}
              </article>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
