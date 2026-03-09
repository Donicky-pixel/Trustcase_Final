import axiosInstance from "@/lib/axios";

export interface UploadedFileResponse {
  id: string;
  file_url: string;
  file_name: string;
  file_size: number;
  sha256: string;
  uploaded_at: string;
}

export interface DeliverableItem {
  id: string;
  milestone_id: string;
  url: string;
  filename: string | null;
  file_size: number | null;
  description: string | null;
  created_at: string;
  attachment_id: string | null;
}

export interface VerifyResult {
  delivery_id: string;
  valid: boolean;
  stored_hash?: string;
  calculated_hash?: string;
  error?: string;
}

export const filesApi = {
  uploadFile: (file: File, milestoneId: string): Promise<UploadedFileResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("related_id", milestoneId);
    formData.append("context", "deliverable");
    return axiosInstance.post("/files/upload", formData).then((res) => res.data);
  },

  getFile: (fileId: string): Promise<UploadedFileResponse> =>
    axiosInstance.get(`/files/${fileId}`).then((res) => res.data),
};

export interface SubmitResult {
  id: string;
  milestone_id: string;
  attachment_id: string;
  status: string;
  submitted_at: string;
}

export const deliverablesApi = {
  listByMilestone: (milestoneId: string): Promise<DeliverableItem[]> =>
    axiosInstance.get(`/milestones/${milestoneId}/deliverables`).then((res) => res.data),

  getById: (deliveryId: string): Promise<DeliverableItem> =>
    axiosInstance.get(`/deliverables/${deliveryId}`).then((res) => res.data),

  submit: (milestoneId: string, attachmentId: string, description = ""): Promise<SubmitResult> => {
    const formData = new FormData();
    formData.append("attachment_id", attachmentId);
    formData.append("description", description);
    return axiosInstance.post(`/milestones/${milestoneId}/submit`, formData).then((res) => res.data);
  },

  verify: (deliveryId: string): Promise<VerifyResult> =>
    axiosInstance.get(`/deliverables/${deliveryId}/verify`).then((res) => res.data),
};
