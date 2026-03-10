import api from '@/lib/axios';

/**
 * Fetch projects with optional filters (pagination, status, client_id)
 */
export const getProjectsAPI = async (
  token: string | null,
  params?: {
    page?: number;
    page_size?: number;
    status?: string;
    client_id?: string;
  }
) => {
  const response = await api.get('/projects', {
    params,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return response.data; // Expected PaginatedProjectResponse
};

/**
 * Fetch a single project by ID
 */
export const getProjectAPI = async (projectId: string, token: string | null = null) => {
  const response = await api.get(`/projects/${projectId}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return response.data;
};
