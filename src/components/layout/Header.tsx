import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";

const navLinks = [
  { label: "探索案件", href: "/projects" },
  { label: "人才", href: "/talents" },
  { label: "組隊大廳", href: "/lobby/browse" },
  { label: "社群", href: "/community" },
  { label: "排行榜", href: "/leaderboard" },
  { label: "費用", href: "/pricing" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/95 backdrop-blur-sm shadow-header"
          : "bg-transparent"
      )}
    >
      <div className="container-tight">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">T</span>
            </div>
            <span className="font-bold text-xl text-gray-900">TrustCase</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-body-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <SignedOut>
              <Button variant="ghost" asChild>
                <Link to="/auth/login" className="w-full h-full flex items-center justify-center">登入</Link>
              </Button>
              <Button variant="default" asChild>
                <Link to="/auth/register" className="w-full h-full flex items-center justify-center">免費註冊</Link>
              </Button>
            </SignedOut>
            <SignedIn>
              <div className="flex items-center gap-4">
                <Button variant="ghost" asChild>
                  <Link to="/dashboard">控制台</Link>
                </Button>
                <UserButton afterSignOutUrl="/" />
              </div>
            </SignedIn>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "關閉選單" : "開啟選單"}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-background border-t border-gray-200 animate-fade-in">
          <div className="container-tight py-4">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="py-3 px-4 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-200">
              <SignedOut>
                <Button variant="ghost" className="w-full justify-center p-0" asChild>
                  <Link to="/auth/login" className="w-full h-full flex items-center justify-center py-2">登入</Link>
                </Button>
                <Button variant="default" className="w-full justify-center p-0" asChild>
                  <Link to="/auth/register" className="w-full h-full flex items-center justify-center py-2">免費註冊</Link>
                </Button>
              </SignedOut>
              <SignedIn>
                <div className="flex flex-col gap-3">
                  <Button variant="ghost" className="w-full justify-center" asChild>
                    <Link to="/dashboard">控制台</Link>
                  </Button>
                  <div className="flex justify-center py-2">
                    <UserButton afterSignOutUrl="/" />
                  </div>
                </div>
              </SignedIn>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
