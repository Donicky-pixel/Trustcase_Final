// ============================================================
// TrustCase - Auth Feature Public API
// ============================================================

// Server Actions
export {
  selectRole,
  updateProfile,
  getMe,
  verifyLinkedIn,
  verifyGitHub,
} from './actions/auth.actions';

// Types
export type {
  OnboardingStep,
  AuthStatus,
  RoleOption,
} from './types';

export { ROLE_OPTIONS } from './types';
