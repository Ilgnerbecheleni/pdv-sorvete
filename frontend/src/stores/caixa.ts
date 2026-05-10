import { create } from "zustand";
import type { Caixa } from "@/types";
import { caixaService } from "@/services";

interface CaixaState {
  caixa: Caixa | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

export const useCaixa = create<CaixaState>((set) => ({
  caixa: null,
  loading: false,
  refresh: async () => {
    set({ loading: true });
    try {
      const c = await caixaService.aberto();
      set({ caixa: c, loading: false });
    } catch {
      set({ caixa: null, loading: false });
    }
  },
}));
