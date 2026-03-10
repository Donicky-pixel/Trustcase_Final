-- MBTI 類型 Enum
CREATE TYPE public.mbti_type AS ENUM (
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP'
);

-- MBTI 題目類別（用於計算四個維度）
CREATE TYPE public.mbti_dimension AS ENUM ('EI', 'SN', 'TF', 'JP');

-- 學習資源類別
CREATE TYPE public.learning_category AS ENUM ('技術', '溝通', '接案技巧', '財務管理');

-- 知識庫類別
CREATE TYPE public.knowledge_category AS ENUM ('入門指南', '發案流程', '接案流程', '金流相關', '爭議處理', '帳號設定');

-- ====================
-- MBTI 題目表
-- ====================
CREATE TABLE public.mbti_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_number INTEGER NOT NULL UNIQUE,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  dimension public.mbti_dimension NOT NULL,
  a_preference CHAR(1) NOT NULL, -- E/I, S/N, T/F, J/P
  b_preference CHAR(1) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- MBTI 測試結果表
CREATE TABLE public.mbti_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  mbti_type public.mbti_type NOT NULL,
  e_score INTEGER NOT NULL DEFAULT 0,
  i_score INTEGER NOT NULL DEFAULT 0,
  s_score INTEGER NOT NULL DEFAULT 0,
  n_score INTEGER NOT NULL DEFAULT 0,
  t_score INTEGER NOT NULL DEFAULT 0,
  f_score INTEGER NOT NULL DEFAULT 0,
  j_score INTEGER NOT NULL DEFAULT 0,
  p_score INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_mbti_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- MBTI 測試進度暫存表（用於測試中斷後繼續）
CREATE TABLE public.mbti_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  answers JSONB NOT NULL DEFAULT '{}',
  current_question INTEGER NOT NULL DEFAULT 1,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_mbti_progress_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- ====================
-- 學習資源表
-- ====================
CREATE TABLE public.learning_resources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category public.learning_category NOT NULL,
  thumbnail_url TEXT,
  content_url TEXT,
  content_type TEXT NOT NULL DEFAULT 'article', -- article, video, course
  duration_minutes INTEGER,
  view_count INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 學習進度表
CREATE TABLE public.learning_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  resource_id UUID NOT NULL REFERENCES public.learning_resources(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  progress_percentage INTEGER NOT NULL DEFAULT 0,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_learning_progress_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT unique_user_resource UNIQUE (user_id, resource_id)
);

-- ====================
-- 知識庫表
-- ====================
CREATE TABLE public.knowledge_articles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category public.knowledge_category NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  helpful_count INTEGER NOT NULL DEFAULT 0,
  not_helpful_count INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 知識庫文章關聯（相關文章）
CREATE TABLE public.knowledge_article_relations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  article_id UUID NOT NULL REFERENCES public.knowledge_articles(id) ON DELETE CASCADE,
  related_article_id UUID NOT NULL REFERENCES public.knowledge_articles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT unique_article_relation UNIQUE (article_id, related_article_id),
  CONSTRAINT no_self_relation CHECK (article_id != related_article_id)
);

-- 知識庫文章回饋表
CREATE TABLE public.knowledge_article_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  article_id UUID NOT NULL REFERENCES public.knowledge_articles(id) ON DELETE CASCADE,
  is_helpful BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT unique_user_article_feedback UNIQUE (user_id, article_id)
);

-- ====================
-- 社群活動表
-- ====================
CREATE TABLE public.community_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  event_url TEXT,
  event_type TEXT NOT NULL DEFAULT 'online', -- online, offline
  max_participants INTEGER,
  current_participants INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 社群活動報名表
CREATE TABLE public.community_event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.community_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_registration_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT unique_event_registration UNIQUE (event_id, user_id)
);

-- ====================
-- RLS 政策
-- ====================
ALTER TABLE public.mbti_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mbti_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mbti_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_article_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_article_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_event_registrations ENABLE ROW LEVEL SECURITY;

-- MBTI 題目：所有已登入用戶可查看
CREATE POLICY "Authenticated users can view MBTI questions"
  ON public.mbti_questions FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- MBTI 結果：只能查看/建立自己的
CREATE POLICY "Users can view their own MBTI results"
  ON public.mbti_results FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own MBTI results"
  ON public.mbti_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- MBTI 進度：只能管理自己的
CREATE POLICY "Users can manage their own MBTI progress"
  ON public.mbti_progress FOR ALL
  USING (auth.uid() = user_id);

-- 學習資源：已發布的對所有已登入用戶可見
CREATE POLICY "Authenticated users can view published learning resources"
  ON public.learning_resources FOR SELECT
  USING (is_published = true AND auth.uid() IS NOT NULL);

-- 學習進度：只能管理自己的
CREATE POLICY "Users can manage their own learning progress"
  ON public.learning_progress FOR ALL
  USING (auth.uid() = user_id);

-- 知識庫文章：已發布的對所有已登入用戶可見
CREATE POLICY "Authenticated users can view published knowledge articles"
  ON public.knowledge_articles FOR SELECT
  USING (is_published = true AND auth.uid() IS NOT NULL);

-- 知識庫文章關聯：已登入用戶可見
CREATE POLICY "Authenticated users can view article relations"
  ON public.knowledge_article_relations FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 知識庫回饋：管理自己的
CREATE POLICY "Users can manage their own article feedback"
  ON public.knowledge_article_feedback FOR ALL
  USING (auth.uid() = user_id);

-- 社群活動：已發布的對所有已登入用戶可見
CREATE POLICY "Authenticated users can view published events"
  ON public.community_events FOR SELECT
  USING (is_published = true AND auth.uid() IS NOT NULL);

-- 活動報名：管理自己的
CREATE POLICY "Users can manage their own event registrations"
  ON public.community_event_registrations FOR ALL
  USING (auth.uid() = user_id);

-- ====================
-- Triggers
-- ====================
CREATE TRIGGER update_mbti_progress_updated_at
  BEFORE UPDATE ON public.mbti_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_learning_resources_updated_at
  BEFORE UPDATE ON public.learning_resources
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_learning_progress_updated_at
  BEFORE UPDATE ON public.learning_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_knowledge_articles_updated_at
  BEFORE UPDATE ON public.knowledge_articles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_community_events_updated_at
  BEFORE UPDATE ON public.community_events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ====================
-- 種子資料：MBTI 題目（20 題作為示範）
-- ====================
INSERT INTO public.mbti_questions (question_number, question_text, option_a, option_b, dimension, a_preference, b_preference) VALUES
(1, '在團隊合作中，你更傾向於...', '主導討論方向，提出具體建議', '傾聽他人意見，整合不同觀點', 'EI', 'E', 'I'),
(2, '面對新專案時，你通常會...', '先收集資料，詳細規劃再行動', '快速開始，邊做邊調整方向', 'JP', 'J', 'P'),
(3, '遇到技術問題時，你偏好...', '查閱文件，尋找已驗證的解法', '嘗試創新方法，探索新可能', 'SN', 'S', 'N'),
(4, '與案主溝通時，你更重視...', '邏輯清晰，數據支撐的說明', '同理心理解，建立信任關係', 'TF', 'T', 'F'),
(5, '空閒時間你更喜歡...', '參加技術社群活動，認識新朋友', '獨自學習新技術，提升技能', 'EI', 'E', 'I'),
(6, '制定專案時程時，你傾向...', '設定明確截止日，按計畫執行', '保持彈性，根據情況調整', 'JP', 'J', 'P'),
(7, '學習新技術時，你更喜歡...', '按步驟學習基礎知識', '直接實作，從做中學', 'SN', 'S', 'N'),
(8, '當專案出現爭議時，你會...', '客觀分析問題，找出最佳方案', '考慮各方感受，尋求共識', 'TF', 'T', 'F'),
(9, '工作方式上，你更偏好...', '開放式辦公，隨時與團隊討論', '安靜獨立空間，專注工作', 'EI', 'E', 'I'),
(10, '對待 deadline 的態度是...', '提前完成，預留緩衝時間', '截止日期是動力來源', 'JP', 'J', 'P'),
(11, '閱讀技術文件時，你會...', '仔細閱讀每個細節', '快速掃過，抓取重點概念', 'SN', 'S', 'N'),
(12, '給予他人反饋時，你傾向...', '直接指出問題，提供改進方向', '先肯定優點，婉轉提出建議', 'TF', 'T', 'F'),
(13, '參與會議時，你更常...', '積極發言，分享想法', '先聽取他人意見，再表達觀點', 'EI', 'E', 'I'),
(14, '你的工作清單通常...', '詳細列出每個步驟', '記錄大方向，細節隨機應變', 'JP', 'J', 'P'),
(15, '解決問題時，你更依賴...', '過去的經驗和成功案例', '直覺和創意思維', 'SN', 'S', 'N'),
(16, '團隊成員犯錯時，你會...', '分析錯誤原因，建立預防機制', '理解犯錯的壓力，給予支持', 'TF', 'T', 'F'),
(17, '休息充電的方式是...', '和朋友聚會聊天', '獨處閱讀或看影片', 'EI', 'E', 'I'),
(18, '你對「計畫趕不上變化」的看法是...', '應該更完善計畫，減少變數', '變化是常態，保持彈性更重要', 'JP', 'J', 'P'),
(19, '在專案報告中，你更注重...', '具體數據和實際成果', '願景和未來可能性', 'SN', 'S', 'N'),
(20, '做決定時，你更看重...', '什麼是對的、有效率的', '什麼對人的影響最好', 'TF', 'T', 'F');

-- ====================
-- 種子資料：學習資源
-- ====================
INSERT INTO public.learning_resources (title, description, category, content_type, duration_minutes, view_count, rating, rating_count, is_featured, order_index) VALUES
('如何撰寫吸引人的投標提案', '學習撰寫投標提案的技巧，提升中標率', '接案技巧', 'article', 15, 1234, 4.8, 156, true, 1),
('與案主有效溝通的 10 個技巧', '建立良好的客戶關係，減少爭議', '溝通', 'article', 20, 987, 4.9, 98, true, 2),
('接案者的稅務與財務管理', '了解稅務申報與收入管理', '財務管理', 'article', 25, 756, 4.7, 67, true, 3),
('Git 版本控制最佳實踐', '專業開發者必備的版本控制技能', '技術', 'video', 45, 2341, 4.6, 234, false, 4),
('專案估時的藝術', '如何準確估算專案時程與成本', '接案技巧', 'article', 18, 1567, 4.8, 189, true, 5),
('遠端工作效率提升指南', '在家工作也能保持高效產出', '接案技巧', 'course', 60, 892, 4.5, 78, false, 6),
('處理困難客戶的策略', '面對挑戰性客戶的溝通技巧', '溝通', 'article', 12, 654, 4.7, 45, false, 7),
('建立個人品牌的重要性', '打造專業形象，吸引優質案源', '接案技巧', 'video', 30, 1123, 4.6, 112, false, 8);

-- ====================
-- 種子資料：知識庫文章
-- ====================
INSERT INTO public.knowledge_articles (slug, title, content, category, is_featured, order_index) VALUES
('what-is-trustcase', '什麼是 TrustCase？', 'TrustCase 是台灣首個以履約保障為核心的軟體外包平台。\n\n我們透過以下機制確保案主與接案者的合作順利：\n\n## 1. AI 輔助規格產出\n將模糊的需求轉化為清晰的驗收標準\n\n## 2. 里程碑資金託管\n分階段託管資金，驗收通過才放款\n\n## 3. 客觀 KPI 評價\n基於準時率、一次驗收率等數據評價，而非主觀評價\n\n## 4. 快速爭議處理\n專業仲裁機制，7 天內完成裁決', '入門指南', true, 1),
('how-to-register', '如何註冊帳號？', '## 註冊流程\n\n1. 點擊首頁右上角「註冊」按鈕\n2. 輸入電子郵件與密碼\n3. 驗證電子郵件\n4. 完成基本資料設定\n5. 選擇身份：案主或接案者\n\n## 注意事項\n\n- 請使用常用的電子郵件\n- 密碼需至少 8 個字元\n- 接案者需完成 KYC 驗證', '入門指南', true, 2),
('kyc-requirements', 'KYC 驗證需要什麼文件？', '## 必要文件\n\n- 身分證正反面 或\n- 護照個人資料頁 或\n- 居留證正反面\n\n## 驗證流程\n\n1. 上傳證件照片\n2. 拍攝自拍照（與證件比對）\n3. 等待審核（約 1-3 個工作天）\n\n## 審核標準\n\n- 證件必須清晰可辨識\n- 自拍照需與證件照片相符\n- 證件需在有效期內', '入門指南', true, 3),
('how-to-post-project', '如何發布案件？', '## 發布流程\n\n1. 點擊「發布案件」\n2. 填寫專案基本資訊\n3. 設定預算與時程\n4. 使用 AI 輔助產出驗收標準\n5. 預覽並發布\n\n## 建議\n\n- 詳細描述專案需求\n- 設定合理的預算範圍\n- 明確定義驗收標準', '發案流程', true, 4),
('ai-spec-generation', 'AI 規格產出如何使用？', '## 功能介紹\n\nAI 規格產出可以幫助你將模糊的需求轉化為清晰的驗收標準。\n\n## 使用方式\n\n1. 描述你的專案需求\n2. AI 會自動分析並產出結構化規格\n3. 你可以編輯或調整產出內容\n4. 確認後作為驗收依據', '發案流程', false, 5),
('how-to-bid', '如何投標案件？', '## 投標流程\n\n1. 瀏覽案件大廳\n2. 選擇有興趣的案件\n3. 撰寫提案內容\n4. 設定報價與時程\n5. 提交投標\n\n## 提案技巧\n\n- 展示相關作品集\n- 說明你的優勢與經驗\n- 提供明確的執行計畫', '接案流程', true, 6),
('how-to-join-lobby', '如何加入組隊大廳？', '## 什麼是組隊大廳？\n\n組隊大廳讓接案者可以組成團隊，共同承接大型專案。\n\n## 加入方式\n\n1. 進入組隊大廳\n2. 瀏覽公開房間\n3. 查看徵求的角色與門檻\n4. 提交申請\n5. 等待房主審核', '接案流程', false, 7),
('rank-calculation', '牌位如何計算？', '## 牌位等級\n\n從低到高：鐵牌、銅牌、銀牌、金牌、白金、鑽石、大師、菁英\n\n## 計算因素\n\n- 準時率\n- 一次驗收率\n- 完成專案數\n- 客戶評價\n\n## 升級方式\n\n持續完成專案並保持良好績效即可累積積分升級。', '接案流程', true, 8),
('platform-fees', '平台如何收費？', '## 費用結構\n\n- **案主**：5% 服務費\n- **接案者**：10% 服務費\n\n## 收費時機\n\n服務費在里程碑驗收通過、款項撥付時扣除。\n\n## 無隱藏費用\n\n- 免費註冊\n- 免費發布案件\n- 免費投標', '金流相關', true, 9),
('escrow-mechanism', '託管機制如何運作？', '## 託管流程\n\n1. 案主發布案件並設定里程碑\n2. 合約成立後，案主將款項存入託管帳戶\n3. 接案者完成里程碑並提交交付\n4. 案主驗收通過後，款項自動撥付\n5. 如有爭議，進入仲裁流程\n\n## 安全保障\n\n- 資金由平台託管，雙方都有保障\n- 驗收標準明確，減少爭議', '金流相關', true, 10),
('how-to-withdraw', '如何提領收入？', '## 提領方式\n\n1. 進入財務管理\n2. 選擇「提領」\n3. 選擇收款帳戶\n4. 輸入提領金額\n5. 確認並送出\n\n## 注意事項\n\n- 需先綁定銀行帳戶\n- 處理時間約 1-3 個工作天\n- 單筆最低提領金額 $1,000', '金流相關', false, 11),
('dispute-process', '爭議如何處理？', '## 發起爭議\n\n當雙方對驗收結果無法達成共識時，可以發起爭議。\n\n## 處理流程\n\n1. 提交爭議說明\n2. 雙方提供相關證據\n3. 平台仲裁員介入審理\n4. 7 天內作出裁決\n5. 依裁決結果處理款項\n\n## 避免爭議\n\n- 事前明確驗收標準\n- 保持良好溝通紀錄', '爭議處理', true, 12);