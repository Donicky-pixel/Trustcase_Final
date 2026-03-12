import axiosInstance from "@/lib/axios";

export interface UploadedFileResponse {
  id: string;
  file_url: string;
  file_name?: string;
  filename?: string;    // 後端實際回傳的欄位名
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
  version: number;
  is_latest: boolean;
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

  getDownloadUrl: (fileId: string): Promise<{ file_id: string; download_url: string; expires_in: number | null }> =>
    axiosInstance.get(`/files/${fileId}/download`).then((res) => res.data),

  uploadProjectFile: (file: File, projectId: string): Promise<UploadedFileResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("related_id", projectId);
    formData.append("context", "project");
    return axiosInstance.post("/files/upload", formData).then((res) => res.data);
  },
};

export interface ProjectMediaItem {
  id: string;
  filename: string | null;
  original_filename: string | null;
  file_size: number | null;
  mime_type: string | null;
  uploaded_by: string;
  created_at: string;
}

export const mediaApi = {
  listProjectMedia: (projectId: string): Promise<ProjectMediaItem[]> =>
    axiosInstance.get(`/projects/${projectId}/media`).then((res) => res.data),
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

  submit: (milestoneId: string, file: UploadedFileResponse, description = ""): Promise<SubmitResult> => {
    return axiosInstance.post(`/milestones/${milestoneId}/submit`, {
      file_url: file.file_url,
      file_name: file.file_name || (file as any).filename,
      file_size: file.file_size,
      content_hash: file.sha256,
      attachment_id: file.id,
      description,
    }).then((res) => res.data);
  },

  verify: (deliveryId: string): Promise<VerifyResult> =>
    axiosInstance.get(`/deliverables/${deliveryId}/verify`).then((res) => res.data),
};
