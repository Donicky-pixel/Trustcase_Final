// ============================================================
// TrustCase - Milestone State Machine
// 對應: TrustCase_Architecture.md §5.2 Milestone Status
// 對應: TrustCase_Module_Specification.md §模組 5
//
// 狀態流:
//   pending → funded → submitted → approved → released
//                 ↑        ↓
//                 └── revision (回到 funded)
//                          ↓
//                       dispute
// ============================================================

import { StateConflictError } from '../../lib/errors';
import type { MilestoneStatus } from '../../lib/types';

export type MilestoneAction =
  | 'FUND'
  | 'SUBMIT'
  | 'APPROVE'
  | 'REQUEST_REVISION'
  | 'RAISE_DISPUTE'
  | 'TRANSFER_COMPLETE'
  | 'REFUND'
  | 'RESOLVE_DISPUTE';

/**
 * 嚴格狀態轉換表
 * key = 當前狀態, value = { action → 目標狀態 }
 */
const TRANSITIONS: Record<MilestoneStatus, Partial<Record<MilestoneAction, MilestoneStatus>>> = {
  pending: {
    FUND: 'funded',
  },
  funded: {
    SUBMIT: 'submitted',
    REFUND: 'refunded',
  },
  submitted: {
    APPROVE: 'approved',
    REQUEST_REVISION: 'funded',
    RAISE_DISPUTE: 'dispute',
  },
  approved: {
    TRANSFER_COMPLETE: 'released',
  },
  released: {
    // Terminal state
  },
  dispute: {
    RESOLVE_DISPUTE: 'funded', // 或 refunded, 由 resolver 決定
  },
  refunded: {
    // Terminal state
  },
};

/**
 * 執行狀態轉換 — 若不合法則拋出 StateConflictError
 *
 * @returns 新的目標狀態
 */
export function transition(current: MilestoneStatus, action: MilestoneAction): MilestoneStatus {
  const allowed = TRANSITIONS[current];
  if (!allowed || !(action in allowed)) {
    throw new StateConflictError(
      `Cannot perform '${action}' on milestone in '${current}' status. ` +
      `Allowed actions: [${Object.keys(allowed || {}).join(', ')}]`
    );
  }
  return allowed[action]!;
}

/**
 * 檢查動作是否合法（不拋錯）
 */
export function canTransition(current: MilestoneStatus, action: MilestoneAction): boolean {
  const allowed = TRANSITIONS[current];
  return !!allowed && action in allowed;
}

/**
 * 取得某狀態下所有可執行的動作
 */
export function availableActions(current: MilestoneStatus): MilestoneAction[] {
  return Object.keys(TRANSITIONS[current] || {}) as MilestoneAction[];
}

/**
 * 紅綠燈判斷: checklist 全部 checked → green
 */
export function computeStatusLight(checklist: { checked: boolean }[]): 'green' | 'red' {
  if (checklist.length === 0) return 'red';
  return checklist.every((item) => item.checked) ? 'green' : 'red';
}
