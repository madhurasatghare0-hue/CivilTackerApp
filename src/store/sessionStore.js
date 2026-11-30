// src/store/sessionStore.js
// Who is logged in, their role, and the app language. Shared by every screen.

import { create } from 'zustand';

export const useSession = create((set) => ({
    user: null, // the logged-in user (from sampleData USERS)
    role: null, // 'LEAD_ARCHITECT' | 'ARCHITECT_TEAM' | 'CLIENT'
    lang: 'en', // 'en' | 'mr'

    toggleLang: () => set((s) => ({ lang: s.lang === 'en' ? 'mr' : 'en' })),
    setLang: (lang) => set({ lang }),

    signIn: (user) => set({ user, role: user.role }),
    signOut: () => set({ user: null, role: null }),
}));