import { Bell, Check, CheckCheck, DollarSign, FileCheck, MessageSquare, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNotifications } from '@/contexts/NotificationContext';
import { formatRelativeTime, NotificationType } from '@/lib/notificationData';

const notificationIcons: Record<NotificationType, React.ReactNode> = {
  milestone_funded: <DollarSign className="w-4 h-4 text-status-funded" />,
  milestone_submitted: <FileCheck className="w-4 h-4 text-status-submitted" />,
  milestone_released: <Check className="w-4 h-4 text-status-released" />,
  new_message: <MessageSquare className="w-4 h-4 text-primary" />,
  new_proposal: <Users className="w-4 h-4 text-primary" />,
  contract_started: <FileCheck className="w-4 h-4 text-primary" />,
};

export function NotificationDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-primary">
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border">
          <span className="font-semibold">通知</span>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-auto py-1 px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={markAllAsRead}
            >
              <CheckCheck className="w-3 h-3 mr-1" />
              全部標為已讀
            </Button>
          )}
        </div>
        
        <ScrollArea className="h-[320px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Bell className="w-8 h-8 mb-2 opacity-50" />
              <span className="text-sm">暫無通知</span>
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={`px-3 py-3 cursor-pointer focus:bg-muted ${
                  !notification.read ? 'bg-primary/5' : ''
                }`}
                onClick={() => markAsRead(notification.id)}
                asChild
              >
                <Link to={notification.contractId ? `/contracts/${notification.contractId}` : '#'}>
                  <div className="flex gap-3 w-full">
                    <div className="flex-shrink-0">
                      {notification.senderAvatar ? (
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={notification.senderAvatar} alt={notification.senderName} />
                          <AvatarFallback>{notification.senderName?.[0]}</AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          {notificationIcons[notification.type]}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-sm font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notification.message}
                      </p>
                      <span className="text-xs text-muted-foreground/70 mt-1 block">
                        {formatRelativeTime(notification.createdAt)}
                      </span>
                    </div>
                  </div>
                </Link>
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
        
        <DropdownMenuSeparator />
        <div className="p-2">
          <Button variant="ghost" className="w-full text-sm" size="sm">
            查看所有通知
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
