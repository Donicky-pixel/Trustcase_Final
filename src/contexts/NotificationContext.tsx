import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { toast } from 'sonner';
import { Notification, mockNotifications, notificationTypeLabels } from '@/lib/notificationData';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  triggerMilestoneNotification: (milestoneDescription: string, type: 'submitted' | 'funded' | 'released') => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    
    setNotifications(prev => [newNotification, ...prev]);
    
    // Show toast notification
    toast(notification.title, {
      description: notification.message,
    });
  }, []);

  const triggerMilestoneNotification = useCallback((milestoneDescription: string, type: 'submitted' | 'funded' | 'released') => {
    const messages = {
      submitted: {
        title: '交付成果已提交',
        message: `「${milestoneDescription}」已提交，等待審核`,
      },
      funded: {
        title: '款項已入金託管',
        message: `「${milestoneDescription}」的款項已成功入金`,
      },
      released: {
        title: '款項已撥付',
        message: `「${milestoneDescription}」已審核通過，款項已撥付`,
      },
    };

    const { title, message } = messages[type];
    
    addNotification({
      type: `milestone_${type}` as Notification['type'],
      title,
      message,
      contractId: 'contract-1',
    });
  }, [addNotification]);

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      addNotification,
      triggerMilestoneNotification,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
