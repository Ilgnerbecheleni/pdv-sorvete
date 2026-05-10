import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authService } from "@/services";
export const useAuth = create()(persist((set) => ({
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
}), {
    name: "pdv-auth",
    partialize: (s) => ({ token: s.token, user: s.user }),
}));
