// TrustCase Mock Data - Traditional Chinese

export type UserRole = 'client' | 'freelancer';

export interface User {
  id: string;
  name: string;
  avatar: string;
  title: string;
  role: UserRole;
  successRate?: number;
  totalEarnings?: number;
  completedJobs?: number;
}

export interface Milestone {
  id: string;
  description: string;
  dueDate: string;
  amount: number;
  status: 'pending' | 'funded' | 'submitted' | 'released';
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  budgetType: 'hourly' | 'fixed';
  duration: 'small' | 'medium' | 'large';
  experienceLevel: 'entry' | 'intermediate' | 'expert';
  status: 'draft' | 'open' | 'in_progress' | 'completed';
  postedAt: string;
  clientId: string;
  proposals?: number;
  milestones?: Milestone[];
}

export interface Contract {
  id: string;
  jobId: string;
  jobTitle: string;
  clientId: string;
  freelancerId: string;
  totalBudget: number;
  status: 'active' | 'completed' | 'disputed';
  startDate: string;
  milestones: Milestone[];
}

// Mock Users
export const mockClient: User = {
  id: 'client-1',
  name: '張志明',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  title: '科技公司創辦人',
  role: 'client',
};

export const mockFreelancer: User = {
  id: 'freelancer-1',
  name: '林美玲',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
  title: '資深全端工程師',
  role: 'freelancer',
  successRate: 98,
  totalEarnings: 1250000,
  completedJobs: 47,
};

// Mock Jobs
export const mockJobs: Job[] = [
  {
    id: 'job-1',
    title: '電商網站全面改版',
    description: '需要一位經驗豐富的全端工程師，協助我們將現有的電商平台進行全面改版。包含前端UI/UX優化、後端API重構，以及資料庫效能調校。希望能採用現代化的技術棧如React、Node.js等。',
    category: '網站開發',
    budget: 150000,
    budgetType: 'fixed',
    duration: 'large',
    experienceLevel: 'expert',
    status: 'open',
    postedAt: '2024-01-15',
    clientId: 'client-1',
    proposals: 12,
  },
  {
    id: 'job-2',
    title: 'iOS/Android 行動應用程式開發',
    description: '開發一款跨平台的行動應用程式，主要功能包含用戶註冊登入、即時通訊、推播通知等。期望使用React Native或Flutter開發。',
    category: '行動應用',
    budget: 200000,
    budgetType: 'fixed',
    duration: 'large',
    experienceLevel: 'expert',
    status: 'open',
    postedAt: '2024-01-14',
    clientId: 'client-2',
    proposals: 8,
  },
  {
    id: 'job-3',
    title: '企業形象網站設計',
    description: '設計一個專業的企業形象網站，需要響應式設計、SEO優化，並整合聯絡表單和Google Analytics。',
    category: '網頁設計',
    budget: 45000,
    budgetType: 'fixed',
    duration: 'small',
    experienceLevel: 'intermediate',
    status: 'open',
    postedAt: '2024-01-13',
    clientId: 'client-3',
    proposals: 23,
  },
  {
    id: 'job-4',
    title: '後台管理系統開發',
    description: '開發一套完整的後台管理系統，包含會員管理、訂單管理、數據報表等功能。需要有良好的使用者體驗和安全性。',
    category: '系統開發',
    budget: 80000,
    budgetType: 'fixed',
    duration: 'medium',
    experienceLevel: 'intermediate',
    status: 'in_progress',
    postedAt: '2024-01-10',
    clientId: 'client-1',
    proposals: 5,
  },
];

// Mock Contract with Milestones
export const mockContract: Contract = {
  id: 'contract-1',
  jobId: 'job-1',
  jobTitle: '電商網站全面改版',
  clientId: 'client-1',
  freelancerId: 'freelancer-1',
  totalBudget: 150000,
  status: 'active',
  startDate: '2024-01-20',
  milestones: [
    {
      id: 'milestone-1',
      description: 'UI/UX 設計稿交付',
      dueDate: '2024-02-05',
      amount: 30000,
      status: 'released',
    },
    {
      id: 'milestone-2',
      description: '前端開發完成',
      dueDate: '2024-02-20',
      amount: 50000,
      status: 'submitted',
    },
    {
      id: 'milestone-3',
      description: '後端 API 開發完成',
      dueDate: '2024-03-05',
      amount: 45000,
      status: 'funded',
    },
    {
      id: 'milestone-4',
      description: '系統整合與上線',
      dueDate: '2024-03-15',
      amount: 25000,
      status: 'pending',
    },
  ],
};

// Categories
export const categories = [
  '網站開發',
  '行動應用',
  '網頁設計',
  '系統開發',
  'UI/UX 設計',
  '資料庫設計',
  'API 開發',
  'DevOps',
  '技術顧問',
  '程式碼審查',
];

// Duration labels
export const durationLabels = {
  small: '小型專案（1-2週）',
  medium: '中型專案（1-2個月）',
  large: '大型專案（3個月以上）',
};

// Experience level labels
export const experienceLevelLabels = {
  entry: '入門級',
  intermediate: '中級',
  expert: '專家級',
};

// Status labels
export const statusLabels = {
  draft: '草稿',
  open: '招募中',
  in_progress: '進行中',
  completed: '已完成',
  pending: '待付款',
  funded: '已入金',
  submitted: '待審核',
  released: '已撥款',
  active: '執行中',
  disputed: '爭議中',
};
