// ============================================================
// TrustCase - Milestone State Machine 單元測試
// 對應: TrustCase_Module_Specification.md §模組 5
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  transition,
  canTransition,
  availableActions,
  computeStatusLight,
} from '@/features/milestone/milestone-state-machine';
import type { MilestoneStatus } from '@/lib/types';

describe('Milestone State Machine', () => {
  // ── Happy Path Transitions ──────────────────────────────

  describe('valid transitions', () => {
    const validPaths: [MilestoneStatus, string, MilestoneStatus][] = [
      ['pending', 'FUND', 'funded'],
      ['funded', 'SUBMIT', 'submitted'],
      ['submitted', 'APPROVE', 'approved'],
      ['submitted', 'REQUEST_REVISION', 'funded'],
      ['submitted', 'RAISE_DISPUTE', 'dispute'],
      ['approved', 'TRANSFER_COMPLETE', 'released'],
      ['funded', 'REFUND', 'refunded'],
    ];

    validPaths.forEach(([from, action, to]) => {
      it(`${from} + ${action} → ${to}`, () => {
        expect(transition(from, action as any)).toBe(to);
      });
    });
  });

  // ── Invalid Transitions ─────────────────────────────────

  describe('invalid transitions throw StateConflictError', () => {
    const invalidPaths: [MilestoneStatus, string][] = [
      ['pending', 'SUBMIT'],
      ['pending', 'APPROVE'],
      ['funded', 'APPROVE'],
      ['funded', 'FUND'],
      ['submitted', 'FUND'],
      ['submitted', 'SUBMIT'],
      ['approved', 'APPROVE'],
      ['released', 'FUND'],
      ['released', 'SUBMIT'],
      ['refunded', 'FUND'],
    ];

    invalidPaths.forEach(([from, action]) => {
      it(`${from} + ${action} → throws`, () => {
        expect(() => transition(from, action as any)).toThrow();
      });
    });
  });

  // ── canTransition ───────────────────────────────────────

  describe('canTransition', () => {
    it('returns true for valid transitions', () => {
      expect(canTransition('pending', 'FUND')).toBe(true);
      expect(canTransition('funded', 'SUBMIT')).toBe(true);
    });

    it('returns false for invalid transitions', () => {
      expect(canTransition('pending', 'SUBMIT')).toBe(false);
      expect(canTransition('released', 'FUND')).toBe(false);
    });
  });

  // ── availableActions ────────────────────────────────────

  describe('availableActions', () => {
    it('pending → [FUND]', () => {
      expect(availableActions('pending')).toEqual(['FUND']);
    });

    it('submitted → [APPROVE, REQUEST_REVISION, RAISE_DISPUTE]', () => {
      const actions = availableActions('submitted');
      expect(actions).toContain('APPROVE');
      expect(actions).toContain('REQUEST_REVISION');
      expect(actions).toContain('RAISE_DISPUTE');
    });

    it('released → [] (terminal)', () => {
      expect(availableActions('released')).toEqual([]);
    });
  });

  // ── computeStatusLight (紅綠燈) ────────────────────────

  describe('computeStatusLight', () => {
    it('all checked → green', () => {
      expect(computeStatusLight([
        { checked: true },
        { checked: true },
        { checked: true },
      ])).toBe('green');
    });

    it('any unchecked → red', () => {
      expect(computeStatusLight([
        { checked: true },
        { checked: false },
        { checked: true },
      ])).toBe('red');
    });

    it('empty checklist → red', () => {
      expect(computeStatusLight([])).toBe('red');
    });
  });
});
