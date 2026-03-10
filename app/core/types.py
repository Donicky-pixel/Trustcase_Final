# ============================================================
# TrustCase API - 共用型別
# 對應: TrustCase_API_Specification.md §2, §5
# ============================================================

from typing import Literal

# ── Milestone ────────────────────────────────────────────────

MilestoneStatus = Literal[
    "pending", "funded", "submitted",
    "approved", "released", "dispute", "refunded",
]

StatusLight = Literal["red", "yellow", "green", "none"]

# ── Project ──────────────────────────────────────────────────

ProjectStatus = Literal[
    "draft", "open", "in_progress",
    "completed", "dispute", "cancelled",
]

# ── Contract ─────────────────────────────────────────────────

ContractStatus = Literal["draft", "pending", "active", "completed", "cancelled"]

# ── Payment ──────────────────────────────────────────────────

PaymentMethod = Literal["credit_card", "atm"]
PaymentStatus = Literal[
    "pending", "authorized", "captured",
    "refunded", "failed", "cancelled",
]

# ── Audit ────────────────────────────────────────────────────

AuditAction = Literal[
    "project_created",
    "project_published",
    "spec_generated",
    "spec_confirmed",
    "contract_generated",
    "contract_signed",
    "contract_downloaded",
    "milestone_created",
    "milestone_funded",
    "milestone_submitted",
    "milestone_approved",
    "milestone_revision_requested",
    "milestone_updated",
    "milestone_deleted",
    "payment_authorized",
    "payment_captured",
    "payment_released",
    "payment_failed",
    "payment_refunded",
    "dispute_raised",
    "dispute_resolved",
    "delivery_submitted",
    "checkout_initiated",
    "checklist_updated",
    "deliverable_downloaded",
    "deliverable_verified",
    "project_intake_analyzed",
    "project_intake_applied",
    "payment_confirmed_by_client",
    "payment_confirmed_by_freelancer",
]
