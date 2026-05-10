import { create } from "zustand";
import { caixaService } from "@/services";
export const useCaixa = create((set) => ({
    caixa: null,
    loading: false,
    refresh: async () => {
        set({ loading: true });
        try {
            const c = await caixaService.aberto();
            set({ caixa: c, loading: false });
        }
        catch {
            set({ caixa: null, loading: false });
        }
    },
}));
