import { create } from "zustand";
import type { CartItem, FormaPagamento, Produto } from "@/types";

interface CartState {
  items: CartItem[];
  desconto: number;
  formaPagamento: FormaPagamento;
  clienteId: number | null;
  add: (produto: Produto, quantidade: number) => void;
  setQuantidade: (produtoId: number, quantidade: number) => void;
  remove: (produtoId: number) => void;
  clear: () => void;
  setDesconto: (v: number) => void;
  setFormaPagamento: (f: FormaPagamento) => void;
  setClienteId: (id: number | null) => void;
  subtotal: () => number;
  total: () => number;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  desconto: 0,
  formaPagamento: "DINHEIRO",
  clienteId: null,
  add: (produto, quantidade) =>
    set((s) => {
      const existing = s.items.find((i) => i.produto.id === produto.id);
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + quantidade } : i
          ),
        };
      }
      return { items: [...s.items, { produto, quantidade }] };
    }),
  setQuantidade: (id, q) =>
    set((s) => ({
      items: s.items.map((i) => (i.produto.id === id ? { ...i, quantidade: Math.max(0, q) } : i)).filter((i) => i.quantidade > 0),
    })),
  remove: (id) => set((s) => ({ items: s.items.filter((i) => i.produto.id !== id) })),
  clear: () => set({ items: [], desconto: 0, formaPagamento: "DINHEIRO", clienteId: null }),
  setDesconto: (v) => set({ desconto: Math.max(0, v) }),
  setFormaPagamento: (f) => set({ formaPagamento: f }),
  setClienteId: (id) => set({ clienteId: id }),
  subtotal: () => get().items.reduce((acc, i) => acc + Number(i.produto.precoVenda) * i.quantidade, 0),
  total: () => Math.max(0, get().subtotal() - get().desconto),
}));
