export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  participantRole?: string;
  participantRankTier?: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  attachments?: string[];
  createdAt: string;
  isRead: boolean;
}

export type NotificationType = 
  | 'bid_received'
  | 'bid_accepted'
  | 'bid_rejected'
  | 'project_status'
  | 'payment_received'
  | 'payment_sent'
  | 'milestone_approved'
  | 'milestone_rejected'
  | 'team_invite'
  | 'team_accepted'
  | 'system_announcement'
  | 'account_security';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedProjectId?: string;
  relatedProjectTitle?: string;
  relatedUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ProjectThread {
  id: string;
  projectId: string;
  projectTitle: string;
  title: string;
  messageCount: number;
  unreadCount: number;
  lastUpdatedAt: string;
}

export interface NotificationSettings {
  emailNewMessage: boolean;
  emailNewBid: boolean;
  emailPayment: boolean;
  emailDailyDigest: boolean;
  desktopNotifications: boolean;
  soundEnabled: boolean;
  notificationFrequency: 'instant' | 'hourly' | 'daily';
}
