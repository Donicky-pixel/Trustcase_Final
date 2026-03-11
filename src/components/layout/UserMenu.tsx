import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LayoutDashboard, LogOut, Settings, User } from "lucide-react";

export function UserMenu() {
    const { user, profile, signOut } = useAuth(true);

    if (!user) return null;

    const displayName = profile?.display_name || user.fullName || user.primaryEmailAddress?.emailAddress?.split("@")[0] || "U";
    const initial = displayName.charAt(0).toUpperCase();
<<<<<<< HEAD
    const avatarUrl = profile?.avatar_url || user?.imageUrl || undefined;
=======
>>>>>>> origin/trustcase_dev_v2

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
                <Avatar className="w-9 h-9 border border-gray-200 hover:ring-2 hover:ring-primary-500 hover:ring-offset-2 transition-all">
<<<<<<< HEAD
                    <AvatarImage src={avatarUrl} className="object-cover" />
=======
                    <AvatarImage src={profile?.avatar_url || undefined} className="object-cover" />
>>>>>>> origin/trustcase_dev_v2
                    <AvatarFallback className="bg-primary-100 text-primary-600 font-semibold">
                        {initial}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {user.primaryEmailAddress?.emailAddress}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                        <Link to="/dashboard" className="cursor-pointer w-full flex items-center">
                            <LayoutDashboard className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span>控制台</span>
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link to="/profile/settings" className="cursor-pointer w-full flex items-center">
                            <Settings className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span>帳號設定</span>
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onClick={() => signOut()}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>登出</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

// Need this wrapper to not complain about DropdownMenuGroup
function DropdownMenuGroup({ children }: { children: React.ReactNode }) {
    return <div className="py-1">{children}</div>;
}
