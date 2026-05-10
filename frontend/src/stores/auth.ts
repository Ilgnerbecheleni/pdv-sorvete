import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Usuario } from "@/types";
import { authService } from "@/services";

interface AuthState {
  token: string | null;
  user: Usuario | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      login: async (email, senha) => {
        const { token, usuario } = await authService.login(email, senha);
        localStorage.setItem("pdv_token", token);
        localStorage.setItem("pdv_user", JSON.stringify(usuario));
        set({ token, user: usuario });
      },
      logout: () => {
        localStorage.removeItem("pdv_token");
        localStorage.removeItem("pdv_user");
        set({ token: null, user: null });
      },
    }),
    {
      name: "pdv-auth",
      partialize: (s) => ({ token: s.token, user: s.user }),
    }
  )
);
