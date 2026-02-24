import type { Config } from 'jest';
import nextJest from 'next/jest';

const createJestConfig = nextJest({
  dir: './',
});

const config: Config = {
  displayName: '@trustcase/web',

  // ── Test Environment ──────────────────────────────────────
  testEnvironment: 'node', // Server-side code (services, routes)

  // ── Test Matching ─────────────────────────────────────────
  testMatch: [
    '<rootDir>/__tests__/**/*.test.ts',
    '<rootDir>/__tests__/**/*.test.tsx',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/.next/', '/coverage/'],

  // ── Module Resolution (mirror tsconfig paths) ─────────────
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/features/(.*)$': '<rootDir>/src/features/$1',
    '^@/components/(.*)$': '<rootDir>/src/components/$1',
    '^@/lib/(.*)$': '<rootDir>/src/lib/$1',
    '^@/services/(.*)$': '<rootDir>/src/services/$1',
    '^@/types/(.*)$': '<rootDir>/src/types/$1',
    '^@trustcase/types$': '<rootDir>/../../packages/types/src',
    '^@trustcase/database$': '<rootDir>/../../packages/database/src',
  },

  // ── Transform ─────────────────────────────────────────────
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: '<rootDir>/tsconfig.json',
      useESM: false,
    }],
  },

  // ── Setup ─────────────────────────────────────────────────
  // setupFiles: ['<rootDir>/__tests__/setup.ts'],

  // ── Coverage ──────────────────────────────────────────────
  collectCoverageFrom: [
    'src/services/**/*.ts',
    'src/lib/**/*.ts',
    'src/app/api/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.test.ts',
  ],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 60,
      lines: 60,
      statements: 60,
    },
  },

  // ── Other ─────────────────────────────────────────────────
  verbose: true,
  clearMocks: true,
  restoreMocks: true,
};

export default createJestConfig(config);
