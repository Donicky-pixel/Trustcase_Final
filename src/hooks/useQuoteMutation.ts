import { useState } from 'react';
import { useAuth as useClerkAuth } from '@clerk/clerk-react';
import { updateQuoteStatusAPI } from '@/api/quotes.api';
import { useToast } from '@/hooks/use-toast';

export const useQuoteMutation = (projectId?: string) => {
  const { getToken } = useClerkAuth();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateStatus = async (quoteId: string, status: string, options?: { showMessage?: boolean }) => {
    if (!projectId) return false;
    
    setIsUpdating(true);
    try {
      const token = await getToken();
      await updateQuoteStatusAPI(projectId, quoteId, status, token);
      
      const showMsg = options?.showMessage ?? (status !== 'viewed');
      
      if (showMsg) {
        let message = "狀態已更新";
        if (status === 'shortlisted') message = "已選定該報價";
        if (status === 'rejected') message = "已拒絕該報價";
        
        toast({ title: "操作成功", description: message });
      }
      return true;
    } catch (error: any) {
      console.error(`更新報價狀態失敗 (${status}):`, error);
      const showMsg = options?.showMessage ?? (status !== 'viewed');
      
      if (showMsg) {
        toast({
          title: "發生錯誤",
          description: error?.response?.data?.detail || "無法更新報價狀態，請稍後再試",
          variant: "destructive",
        });
      }
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  return { updateStatus, isUpdating };
};
