import { create } from "zustand"
import { persist } from "zustand/middleware"
import api from "./axios"

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
}

interface AuthStore {
  user: User | null
  isLoading: boolean
  setUser: (u: User | null) => void
  logout: () => Promise<void>
  hydrate: () => Promise<void>
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      setUser: (user) => set({ user }),
      logout: async () => {
        try { await api.post("/api/auth/logout") } catch {}
        set({ user: null })
        window.location.href = "/login"
      },
      hydrate: async () => {
        try {
          const res = await api.get("/api/auth/me")
          set({ user: res.data.user, isLoading: false })
        } catch {
          set({ user: null, isLoading: false })
        }
      },
    }),
    { name: "aethermed-auth", partialize: (s) => ({ user: s.user }) }
  )
)
