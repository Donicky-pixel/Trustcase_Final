// src/clerk.d.ts
export {};

declare global {
  interface Window {
    Clerk: {
      session: {
        getToken: () => Promise<string | null>;
      };
      user: {
        id: string;
      };
    };
  }
}