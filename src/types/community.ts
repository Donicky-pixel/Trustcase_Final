import type { Database } from "@/integrations/supabase/types";

// Enums from database
export type MbtiType = Database["public"]["Enums"]["mbti_type"];
export type MbtiDimension = Database["public"]["Enums"]["mbti_dimension"];
export type LearningCategory = Database["public"]["Enums"]["learning_category"];
export type KnowledgeCategory = Database["public"]["Enums"]["knowledge_category"];

// MBTI Question
export interface MbtiQuestion {
  id: string;
  question_number: number;
  question_text: string;
  option_a: string;
  option_b: string;
  dimension: MbtiDimension;
  a_preference: string;
  b_preference: string;
}

// MBTI Result
export interface MbtiResult {
  id: string;
  user_id: string;
  mbti_type: MbtiType;
  e_score: number;
  i_score: number;
  s_score: number;
  n_score: number;
  t_score: number;
  f_score: number;
  j_score: number;
  p_score: number;
  completed_at: string;
}

// MBTI Progress
export interface MbtiProgress {
  id: string;
  user_id: string;
  answers: Record<number, "A" | "B">;
  current_question: number;
  started_at: string;
  updated_at: string;
}

// Learning Resource
export interface LearningResource {
  id: string;
  title: string;
  description: string | null;
  category: LearningCategory;
  thumbnail_url: string | null;
  content_url: string | null;
  content_type: string;
  duration_minutes: number | null;
  view_count: number;
  rating: number | null;
  rating_count: number;
  is_featured: boolean;
  order_index: number;
}

// Learning Progress
export interface LearningProgress {
  id: string;
  user_id: string;
  resource_id: string;
  is_completed: boolean;
  progress_percentage: number;
  rating: number | null;
  completed_at: string | null;
}

// Knowledge Article
export interface KnowledgeArticle {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: KnowledgeCategory;
  is_featured: boolean;
  helpful_count: number;
  not_helpful_count: number;
  order_index: number;
}

// Community Event
export interface CommunityEvent {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  event_url: string | null;
  event_type: string;
  max_participants: number | null;
  current_participants: number;
}

// MBTI Type Descriptions
export interface MbtiTypeInfo {
  type: MbtiType;
  title: string;
  description: string;
  traits: string[];
  projectTypes: string[];
  communicationTips: string[];
}

// MBTI Type Information Map
export const mbtiTypeInfo: Record<MbtiType, MbtiTypeInfo> = {
  INTJ: {
    type: "INTJ",
    title: "策略規劃師",
    description: "你是一位善於系統化思考的接案者，擅長將複雜需求拆解為可執行的方案。",
    traits: ["獨立思考，善於規劃", "追求效率與品質", "重視邏輯與結構", "喜歡解決複雜問題"],
    projectTypes: ["系統架構設計", "技術顧問", "獨立開發專案"],
    communicationTips: ["提供詳細的技術方案", "設定明確的里程碑", "定期以數據呈現進度"],
  },
  INTP: {
    type: "INTP",
    title: "邏輯分析師",
    description: "你是一位熱愛分析與探索的接案者，擅長發現問題的本質並提出創新解法。",
    traits: ["分析能力強", "好奇心旺盛", "獨立作業效率高", "重視理論基礎"],
    projectTypes: ["研究型專案", "演算法開發", "技術評估"],
    communicationTips: ["用邏輯解釋決策", "提供技術深度分析", "給予充分思考時間"],
  },
  ENTJ: {
    type: "ENTJ",
    title: "果斷領導者",
    description: "你是一位天生的領導者，擅長帶領團隊達成目標，具有強大的執行力。",
    traits: ["領導力強", "目標導向", "善於決策", "追求效率"],
    projectTypes: ["專案管理", "團隊協作專案", "企業解決方案"],
    communicationTips: ["直接明確地溝通", "展現專業自信", "主動提供解決方案"],
  },
  ENTP: {
    type: "ENTP",
    title: "創新挑戰者",
    description: "你是一位充滿創意的接案者，喜歡挑戰傳統並提出新穎的解決方案。",
    traits: ["創意豐富", "適應力強", "善於辯論", "喜歡新挑戰"],
    projectTypes: ["概念驗證", "創新產品開發", "顧問諮詢"],
    communicationTips: ["保持開放討論", "提出多種可能性", "靈活應對變化"],
  },
  INFJ: {
    type: "INFJ",
    title: "洞察顧問",
    description: "你是一位具有洞察力的接案者，能夠理解客戶的深層需求並提供貼心解法。",
    traits: ["洞察力強", "富有同理心", "追求有意義的工作", "完美主義"],
    projectTypes: ["使用者體驗設計", "品牌策略", "客製化解決方案"],
    communicationTips: ["傾聽並理解需求", "提供有深度的建議", "建立長期信任關係"],
  },
  INFP: {
    type: "INFP",
    title: "理想創作者",
    description: "你是一位充滿理想的接案者，透過創意工作來表達價值觀與願景。",
    traits: ["創意充沛", "價值導向", "適應力強", "善於書面表達"],
    projectTypes: ["內容創作", "品牌設計", "自由創作專案"],
    communicationTips: ["展現真誠與熱情", "分享創作理念", "給予創作空間"],
  },
  ENFJ: {
    type: "ENFJ",
    title: "協調推動者",
    description: "你是一位擅長連結人與人的接案者，能夠協調各方並推動專案前進。",
    traits: ["人際關係佳", "善於激勵他人", "組織能力強", "富有責任感"],
    projectTypes: ["團隊專案", "培訓教育", "客戶關係管理"],
    communicationTips: ["保持積極正向", "關注團隊氛圍", "主動提供協助"],
  },
  ENFP: {
    type: "ENFP",
    title: "熱情探索者",
    description: "你是一位充滿熱情的接案者，能夠感染團隊並帶來創新的想法。",
    traits: ["熱情有活力", "創意無限", "善於溝通", "適應力強"],
    projectTypes: ["品牌行銷", "創意發想", "新產品企劃"],
    communicationTips: ["保持熱情活力", "分享創意想法", "建立良好關係"],
  },
  ISTJ: {
    type: "ISTJ",
    title: "可靠執行者",
    description: "你是一位值得信賴的接案者，注重細節並能穩定地完成承諾。",
    traits: ["可靠負責", "注重細節", "有條理", "守時守信"],
    projectTypes: ["維護型專案", "文件整理", "品質控管"],
    communicationTips: ["提供明確時程", "準時交付成果", "保持專業態度"],
  },
  ISFJ: {
    type: "ISFJ",
    title: "貼心守護者",
    description: "你是一位細心體貼的接案者，能夠注意到他人忽略的細節。",
    traits: ["細心體貼", "樂於助人", "可靠穩定", "記憶力佳"],
    projectTypes: ["客戶服務", "細節導向專案", "後勤支援"],
    communicationTips: ["展現關心與支持", "注意客戶細節需求", "提供穩定服務"],
  },
  ESTJ: {
    type: "ESTJ",
    title: "效率管理者",
    description: "你是一位注重效率的接案者，擅長組織資源並達成目標。",
    traits: ["組織力強", "效率優先", "決策果斷", "重視規則"],
    projectTypes: ["專案管理", "流程優化", "團隊協調"],
    communicationTips: ["直接有效地溝通", "設定明確期望", "按計劃執行"],
  },
  ESFJ: {
    type: "ESFJ",
    title: "和諧促進者",
    description: "你是一位擅長營造和諧氛圍的接案者，重視團隊合作與客戶滿意。",
    traits: ["善於社交", "關心他人", "有責任感", "重視和諧"],
    projectTypes: ["團隊合作專案", "客戶服務", "活動籌劃"],
    communicationTips: ["保持友善態度", "關注客戶感受", "促進團隊和諧"],
  },
  ISTP: {
    type: "ISTP",
    title: "技術專家",
    description: "你是一位擅長動手解決問題的接案者，喜歡分析並修復複雜系統。",
    traits: ["動手能力強", "善於分析", "冷靜理性", "效率至上"],
    projectTypes: ["問題診斷", "技術修復", "工具開發"],
    communicationTips: ["提供技術解說", "展示實際成果", "保持簡潔直接"],
  },
  ISFP: {
    type: "ISFP",
    title: "自由藝術家",
    description: "你是一位重視美感與和諧的接案者，透過作品表達獨特的審美觀。",
    traits: ["審美敏銳", "彈性自由", "溫和友善", "重視當下"],
    projectTypes: ["視覺設計", "藝術創作", "體驗設計"],
    communicationTips: ["展現作品風格", "保持開放態度", "尊重創作自由"],
  },
  ESTP: {
    type: "ESTP",
    title: "實戰行動派",
    description: "你是一位喜歡立即行動的接案者，擅長在壓力下快速解決問題。",
    traits: ["行動力強", "適應力佳", "善於應變", "喜歡挑戰"],
    projectTypes: ["緊急專案", "快速原型", "問題排解"],
    communicationTips: ["快速回應需求", "展現解決能力", "保持彈性應變"],
  },
  ESFP: {
    type: "ESFP",
    title: "活力表演者",
    description: "你是一位充滿活力的接案者，能夠帶動氣氛並創造愉快的合作體驗。",
    traits: ["活力充沛", "樂觀開朗", "善於表達", "享受當下"],
    projectTypes: ["創意表演", "活動企劃", "社群經營"],
    communicationTips: ["保持積極態度", "創造愉快氛圍", "靈活應對需求"],
  },
};

// Category labels
export const learningCategoryLabels: Record<LearningCategory, string> = {
  技術: "技術",
  溝通: "溝通",
  接案技巧: "接案技巧",
  財務管理: "財務管理",
};

export const knowledgeCategoryLabels: Record<KnowledgeCategory, string> = {
  入門指南: "入門指南",
  發案流程: "發案流程",
  接案流程: "接案流程",
  金流相關: "金流相關",
  爭議處理: "爭議處理",
  帳號設定: "帳號設定",
};

// Social links
export const socialLinks = [
  {
    id: "discord",
    name: "Discord 社群",
    description: "加入即時討論，獲得第一手平台資訊",
    icon: "💬",
    memberCount: "2,500+",
    url: "https://discord.gg/trustcase",
    buttonText: "加入社群",
  },
  {
    id: "facebook",
    name: "Facebook 社團",
    description: "TrustCase 接案者交流社團",
    icon: "📘",
    memberCount: "1,800+",
    url: "https://facebook.com/groups/trustcase",
    buttonText: "加入社團",
  },
  {
    id: "medium",
    name: "Medium 部落格",
    description: "接案心得、技術文章、平台更新",
    icon: "📝",
    memberCount: "500+",
    url: "https://medium.com/trustcase",
    buttonText: "前往閱讀",
  },
];
