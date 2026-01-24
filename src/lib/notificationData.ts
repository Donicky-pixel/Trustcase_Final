// TrustCase Notification & Message Mock Data

export type NotificationType = 
  | 'milestone_funded' 
  | 'milestone_submitted' 
  | 'milestone_released' 
  | 'new_message' 
  | 'new_proposal'
  | 'contract_started';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  contractId?: string;
  milestoneId?: string;
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  createdAt: string;
  read: boolean;
}

export interface Message {
  id: string;
  contractId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  isOwn?: boolean;
}

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    type: 'milestone_submitted',
    title: '里程碑待審核',
    message: '林美玲已提交「前端開發完成」，請審核交付成果',
    contractId: 'contract-1',
    milestoneId: 'milestone-2',
    senderName: '林美玲',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    createdAt: '2024-01-20T14:30:00',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'new_message',
    title: '新訊息',
    message: '林美玲：請問 API 文件有更新的版本嗎？',
    contractId: 'contract-1',
    senderId: 'freelancer-1',
    senderName: '林美玲',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    createdAt: '2024-01-20T10:15:00',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'milestone_funded',
    title: '款項已入金',
    message: '「後端 API 開發完成」的款項 NT$ 45,000 已入金託管',
    contractId: 'contract-1',
    milestoneId: 'milestone-3',
    createdAt: '2024-01-19T16:00:00',
    read: true,
  },
  {
    id: 'notif-4',
    type: 'new_proposal',
    title: '新提案',
    message: '您的專案「電商網站全面改版」收到了新的提案',
    createdAt: '2024-01-18T09:30:00',
    read: true,
  },
];

// Mock Messages for Contract Room
export const mockMessages: Message[] = [
  {
    id: 'msg-1',
    contractId: 'contract-1',
    senderId: 'client-1',
    senderName: '張志明',
    senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    content: '美玲您好！歡迎加入這個專案，期待與您合作！',
    timestamp: '2024-01-20T09:00:00',
  },
  {
    id: 'msg-2',
    contractId: 'contract-1',
    senderId: 'freelancer-1',
    senderName: '林美玲',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    content: '張先生好！很高興能參與這個專案，我已經開始研究現有的系統架構了。',
    timestamp: '2024-01-20T09:15:00',
  },
  {
    id: 'msg-3',
    contractId: 'contract-1',
    senderId: 'client-1',
    senderName: '張志明',
    senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    content: '太好了！如果您需要任何技術文件或權限，請隨時告訴我。',
    timestamp: '2024-01-20T09:20:00',
  },
  {
    id: 'msg-4',
    contractId: 'contract-1',
    senderId: 'freelancer-1',
    senderName: '林美玲',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    content: '好的，謝謝！對了，請問 API 文件有更新的版本嗎？我看到目前的版本是去年的。',
    timestamp: '2024-01-20T10:15:00',
  },
];

// Notification type labels
export const notificationTypeLabels = {
  milestone_funded: '款項入金',
  milestone_submitted: '交付待審',
  milestone_released: '款項撥付',
  new_message: '新訊息',
  new_proposal: '新提案',
  contract_started: '合約開始',
};

// Format relative time
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '剛剛';
  if (diffMins < 60) return `${diffMins} 分鐘前`;
  if (diffHours < 24) return `${diffHours} 小時前`;
  if (diffDays < 7) return `${diffDays} 天前`;
  
  return date.toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' });
}

export function formatMessageTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
}
