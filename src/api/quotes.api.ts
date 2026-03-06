import api from '@/lib/axios';

export const updateQuoteStatusAPI = async (
  projectId: string,
  quoteId: string,
  status: string,
  token: string | null,
  feedback?: string
) => {
  const response = await api.patch(
    `/projects/${projectId}/quotes/${quoteId}/status`,
    { status, feedback },
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  return response.data;
};

export const getProjectQuotesAPI = async (projectId: string, token: string | null) => {
  const response = await api.get(`/projects/${projectId}/quotes`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return response.data;
};

export const submitQuoteAPI = async (
  projectId: string,
  amount: number,
  duration_weeks: number,
  summary: string,
  token: string | null
) => {
  const response = await api.post(
    `/projects/${projectId}/quotes`,
    { amount, duration_weeks, summary },
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  return response.data;
};
