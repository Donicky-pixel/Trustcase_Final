// src/api/contracts.api.ts
// 對應後端: app/api/v1/contracts.py
import api from '@/lib/axios';

/** POST /projects/{projectId}/contract — 生成合約 */
export const generateContract = async (
  projectId: string,
  terms?: Record<string, unknown>
) => {
  const res = await api.post(`/projects/${projectId}/contract`, { terms });
  return res.data;
};

/** POST /contracts/{contractId}/sign — 簽署合約 */
export const signContract = async (contractId: string) => {
  const res = await api.post(`/contracts/${contractId}/sign`, {
    agreed_to_terms: true,
  });
  return res.data;
};

/** GET /contracts/{contractId} — 取得合約 */
export const getContract = async (contractId: string) => {
  const res = await api.get(`/contracts/${contractId}`);
  return res.data;
};

/** GET /users/me/contracts — 我的合約列表 */
export const listMyContracts = async (params?: {
  status?: string;
  limit?: number;
  cursor?: string;
}) => {
  const res = await api.get('/users/me/contracts', { params });
  return res.data;
};

/** GET /contracts by project — 取得專案的合約 */
export const getContractByProject = async (projectId: string) => {
  // 用 list 篩 project_id，或前端從 project detail 拿
  const res = await api.get('/users/me/contracts');
  const contracts = res.data?.data || [];
  return contracts.find(
    (c: { project_id: string }) => c.project_id === projectId
  ) || null;
};
