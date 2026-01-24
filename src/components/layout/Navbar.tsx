import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Shield, 
  Menu, 
  X, 
  ChevronDown,
  User,
  Briefcase,
  FileText,
  LogOut,
  MessageSquare,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/contexts/UserContext';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { currentRole, currentUser, switchRole } = useUser();
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  const clientNavItems = [
    { label: '發案', href: '/post-job', icon: FileText },
    { label: '我的專案', href: '/dashboard', icon: Briefcase },
  ];

  const freelancerNavItems = [
    { label: '接案大廳', href: '/find-work', icon: Briefcase },
    { label: '我的提案', href: '/my-proposals', icon: FileText },
  ];

  const navItems = currentRole === 'client' ? clientNavItems : freelancerNavItems;

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="container-main">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground transition-transform group-hover:scale-105">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-foreground">TrustCase</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {!isLandingPage && navItems.map((item) => (
              <Link key={item.href} to={item.href}>
                <Button 
                  variant={location.pathname === item.href ? "secondary" : "ghost"} 
                  className="gap-2"
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {!isLandingPage && (
              <>
                {/* Role Switcher */}
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={switchRole}
                  className="hidden sm:flex gap-2 text-xs"
                >
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  {currentRole === 'client' ? '提案者模式' : '接案者模式'}
                </Button>

                {/* Notifications */}
                <NotificationDropdown />

                {/* Messages */}
                <Link to="/contracts/contract-1">
                  <Button variant="ghost" size="icon" className="hidden sm:flex">
                    <MessageSquare className="w-5 h-5" />
                  </Button>
                </Link>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2 pl-2 pr-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                        <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:inline text-sm font-medium">{currentUser.name}</span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{currentUser.name}</p>
                      <p className="text-xs text-muted-foreground">{currentUser.title}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        個人檔案
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/contracts" className="cursor-pointer">
                        <FileText className="mr-2 h-4 w-4" />
                        我的合約
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      設定
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={switchRole}>
                      <Briefcase className="mr-2 h-4 w-4" />
                      切換至{currentRole === 'client' ? '接案者' : '提案者'}模式
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      登出
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}

            {isLandingPage && (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost">登入</Button>
                </Link>
                <Link to="/register">
                  <Button>免費註冊</Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && !isLandingPage && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Button 
                    variant={location.pathname === item.href ? "secondary" : "ghost"} 
                    className="w-full justify-start gap-2"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              ))}
              <Button 
                variant="outline" 
                onClick={switchRole}
                className="mt-2 justify-start gap-2"
              >
                <div className="w-2 h-2 rounded-full bg-primary" />
                切換至{currentRole === 'client' ? '接案者' : '提案者'}模式
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
