// ============================================================
// TrustCase - 共用 API 型別
// 對應文件: TrustCase_API_Specification.md §2, §5
// ============================================================

// ── Error Types ─────────────────────────────────────────────
export type ErrorType =
  | 'invalid_request_error'
  | 'authentication_error'
  | 'authorization_error'
  | 'not_found_error'
  | 'conflict_error'
  | 'rate_limit_error'
  | 'internal_error';

export type ErrorCode =
  | 'parameter_invalid'
  | 'parameter_missing'
  | 'authentication_failed'
  | 'token_expired'
  | 'permission_denied'
  | 'resource_not_found'
  | 'state_conflict'
  | 'contract_not_signed'
  | 'milestone_not_funded'
  | 'duplicate_entry'
  | 'rate_limit_exceeded'
  | 'webhook_signature_invalid'
  | 'ai_service_unavailable'
  | 'stripe_error'
  | 'business_rule_violation'
  | 'freelancer_stripe_not_setup'
  | 'file_too_large'
  | 'unsupported_file_type'
  | 'internal_error';

export interface ApiErrorResponse {
  error: {
    type: ErrorType;
    code: ErrorCode;
    message: string;
    param?: string;
    request_id: string;
  };
}

// ── Pagination ──────────────────────────────────────────────
export interface PaginationParams {
  limit?: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    has_more: boolean;
    next_cursor?: string;
    total?: number;
  };
}

// ── Milestone ───────────────────────────────────────────────
export type MilestoneStatus =
  | 'pending'
  | 'funded'
  | 'submitted'
  | 'approved'
  | 'released'
  | 'dispute'
  | 'refunded';

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  description: string;
  amount: number;
  currency: string;
  status: MilestoneStatus;
  sequence: number;
  due_date: string | null;
  checklist: ChecklistItem[];
  delivery: DeliveryInfo | null;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  item: string;
  checked: boolean;
}

export interface DeliveryInfo {
  file_url: string;
  file_name: string;
  file_size: number;
  content_hash: string;
  description: string;
  submitted_at: string;
}

// ── Escrow ──────────────────────────────────────────────────
export interface EscrowInfo {
  id: string;
  milestone_id: string;
  amount: number;
  currency: string;
  status: 'held' | 'released' | 'refunded';
  stripe_payment_intent_id: string | null;
  created_at: string;
}

// ── Contract ────────────────────────────────────────────────
export type ContractStatus = 'draft' | 'pending' | 'active' | 'completed' | 'cancelled';

export interface Contract {
  id: string;
  project_id: string;
  status: ContractStatus;
  terms: Record<string, unknown>;
  content_hash: string;
  client_signed_at: string | null;
  freelancer_signed_at: string | null;
  created_at: string;
}

// ── Audit ───────────────────────────────────────────────────
export type AuditAction =
  | 'project_created'
  | 'spec_generated'
  | 'spec_confirmed'
  | 'contract_generated'
  | 'contract_signed'
  | 'milestone_created'
  | 'milestone_funded'
  | 'milestone_submitted'
  | 'milestone_approved'
  | 'milestone_revision_requested'
  | 'payment_released'
  | 'payment_failed'
  | 'payment_refunded'
  | 'dispute_raised'
  | 'dispute_resolved'
  | 'delivery_submitted'
  | 'checkout_initiated'
  | 'milestone_updated'
  | 'milestone_deleted'
  | 'checklist_updated'
  | 'project_published'
  | 'deliverable_downloaded'
  | 'deliverable_verified'
  | 'contract_downloaded'
  | 'project_intake_analyzed'
  | 'project_intake_applied';

export interface AuditLog {
  id: string;
  project_id: string;
  user_id: string;
  action: AuditAction;
  payload: Record<string, unknown>;
  payload_hash: string;
  ip_address: string;
  user_agent?: string;
  created_at: string;
}

// ── Webhook ─────────────────────────────────────────────────
export interface WebhookProcessResult {
  event_id: string;
  event_type: string;
  status: 'processed' | 'skipped' | 'error';
  message?: string;
}
