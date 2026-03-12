// src/api/specs.api.ts
// 對應後端: app/api/v1/specs.py + app/api/v1/intake.py
import api from '@/lib/axios';

// ── AI 規格生成 ─────────────────────────────────────────────

/** POST /ai/generate-spec — AI 生成規格書 */
export const generateSpec = async (payload: {
  description: string;
  project_id?: string;
  budget_range?: { min: number; max: number };
  tech_stack?: string[];
  intake_result?: Record<string, unknown>;
}) => {
  const res = await api.post('/ai/generate-spec', payload);
  return res.data;
};

/** POST /specs/{specId}/confirm — 確認規格書 */
export const confirmSpec = async (specId: string) => {
  const res = await api.post(`/specs/${specId}/confirm`);
  return res.data;
};

/** GET /projects/{projectId}/spec — 取得專案規格書 */
export const getProjectSpecs = async (projectId: string) => {
  const res = await api.get(`/projects/${projectId}/spec`);
  return res.data;
};

/** POST /specs/chat — AI 需求對話 */
export const specChat = async (payload: {
  message: string;
  project_id?: string;
  context?: Record<string, unknown>;
}) => {
  const res = await api.post('/specs/chat', payload);
  return res.data;
};

/** POST /specs/estimate — AI 報價估算 */
export const specEstimate = async (payload: {
  spec_id?: string;
  description?: string;
  complexity?: 'low' | 'medium' | 'high';
}) => {
  const res = await api.post('/specs/estimate', payload);
  return res.data;
};

// ── AI 需求分析 (Intake) ────────────────────────────────────

/** POST /ai/intake — AI 需求分析 */
export const analyzeIntake = async (payload: {
  input: string;
  preferred_budget?: { min: number; max: number };
}) => {
  const res = await api.post('/ai/intake', payload);
  return res.data;
};

/** GET /ai/intake/{intakeId} — 取得分析結果 */
export const getIntake = async (intakeId: string) => {
  const res = await api.get(`/ai/intake/${intakeId}`);
  return res.data;
};

/** POST /ai/intake/apply — 一鍵建立專案 */
export const applyIntake = async (intakeId: string) => {
  const res = await api.post('/ai/intake/apply', { intake_id: intakeId });
  return res.data;
};
