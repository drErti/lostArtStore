import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface NotifyRequest {
  slug: string;
  email: string;
  createdAt: number;
}

interface NotifyState {
  requests: NotifyRequest[];
  add: (slug: string, email: string) => void;
  has: (slug: string) => boolean;
}

/**
 * TODO(backend): send the request somewhere the owner can see it — e.g. a Formspree /
 * Netlify Forms endpoint, a Supabase table or an email service. Return false on failure.
 */
export async function sendNotifyRequest(req: NotifyRequest): Promise<boolean> {
  void req;
  return true;
}

export const useNotify = create<NotifyState>()(
  persist(
    (set, get) => ({
      requests: [],
      add: (slug, email) => {
        const req = { slug, email, createdAt: Date.now() };
        set({ requests: [...get().requests.filter((r) => r.slug !== slug), req] });
        void sendNotifyRequest(req);
      },
      has: (slug) => get().requests.some((r) => r.slug === slug),
    }),
    { name: 'las-notify', version: 1 },
  ),
);
