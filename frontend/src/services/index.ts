import { api } from "./api";
import type {
  Caixa,
  Categoria,
  Cliente,
  Configuracoes,
  DashboardDia,
  FormaPagamento,
  Produto,
  Usuario,
  Venda,
  Mesa,
  Pedido
} from "@/types";

export const authService = {
  login: (email: string, senha: string) =>
    api.post<{ token: string; usuario: Usuario }>("/auth/login", { email, senha }).then((r) => r.data),
};

export const dashboardService = {
  dia: () => api.get<DashboardDia>("/dashboard/dia").then((r) => r.data),
};

export const produtosService = {
  list: (search?: string) => api.get<Produto[]>("/produtos", { params: { search } }).then((r) => r.data),
  get: (id: number) => api.get<Produto>(`/produtos/${id}`).then((r) => r.data),
  create: (data: Partial<Produto>) => api.post<Produto>("/produtos", data).then((r) => r.data),
  update: (id: number, data: Partial<Produto>) => api.put<Produto>(`/produtos/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/produtos/${id}`).then((r) => r.data),
};

export const categoriasService = {
  list: () => api.get<Categoria[]>("/categorias").then((r) => r.data),
  create: (data: Partial<Categoria>) => api.post<Categoria>("/categorias", data).then((r) => r.data),
  update: (id: number, data: Partial<Categoria>) => api.put<Categoria>(`/categorias/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/categorias/${id}`).then((r) => r.data),
};

export const clientesService = {
  list: () => api.get<Cliente[]>("/clientes").then((r) => r.data),
  create: (data: Partial<Cliente>) => api.post<Cliente>("/clientes", data).then((r) => r.data),
  update: (id: number, data: Partial<Cliente>) => api.put<Cliente>(`/clientes/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/clientes/${id}`).then((r) => r.data),
};

export interface FinalizarVendaPayload {
  clienteId: number | null;
  desconto: number;
  formaPagamento: FormaPagamento;
  itens: Array<{ produtoId: number; quantidade: number }>;
}

export const vendasService = {
  list: (params?: { de?: string; ate?: string }) =>
    api.get<Venda[]>("/vendas", { params }).then((r) => r.data),
  get: (id: number) => api.get<Venda>(`/vendas/${id}`).then((r) => r.data),
  finalizar: (payload: FinalizarVendaPayload) => api.post<Venda>("/vendas", payload).then((r) => r.data),
  cancelar: (id: number) => api.post<Venda>(`/vendas/${id}/cancelar`).then((r) => r.data),
};

export const caixaService = {
  aberto: () => api.get<Caixa | null>("/caixa/aberto").then((r) => r.data),
  resumo: () =>
    api
      .get<{ totalVendido: number; quantidadeVendas: number; valorCalculado: number; porFormaPagamento: Array<{ formaPagamento: FormaPagamento; total: number }> }>("/caixa/resumo")
      .then((r) => r.data),
  abrir: (valorInicial: number) => api.post<Caixa>("/caixa/abrir", { valorInicial }).then((r) => r.data),
  fechar: (valorFinalInformado: number) =>
    api.post<Caixa>("/caixa/fechar", { valorFinalInformado }).then((r) => r.data),
};

export const estoqueService = {
  entrada: (produtoId: number, quantidade: number, motivo?: string) =>
    api.post("/estoque/entrada", { produtoId, quantidade, motivo }).then((r) => r.data),
  ajuste: (produtoId: number, quantidade: number, motivo?: string) =>
    api.post("/estoque/ajuste", { produtoId, quantidade, motivo }).then((r) => r.data),
  historico: (produtoId: number) =>
    api.get<Array<{ id: number; tipo: string; quantidade: number; motivo?: string; createdAt: string }>>(
      `/estoque/produto/${produtoId}`
    ).then((r) => r.data),
};

export const configuracoesService = {
  get: () => api.get<Configuracoes>("/configuracoes").then((r) => r.data),
  update: (data: Partial<Configuracoes>) => api.put<Configuracoes>("/configuracoes", data).then((r) => r.data),
};

export const mesasService = {
  list: () => api.get<Mesa[]>("/mesas").then((r) => r.data),
  get: (id: number) => api.get<Mesa>(`/mesas/${id}`).then((r) => r.data),
  create: (data: Partial<Mesa>) => api.post<Mesa>("/mesas", data).then((r) => r.data),
  update: (id: number, data: Partial<Mesa>) => api.put<Mesa>(`/mesas/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/mesas/${id}`).then((r) => r.data),
};

export const pedidosService = {
  abrir: (mesaId: number) => api.post<Pedido>("/pedidos/abrir", { mesaId }).then((r) => r.data),
  adicionarItem: (mesaId: number, produtoId: number, quantidade: number, observacao?: string) => 
    api.post<Pedido>("/pedidos/item", { mesaId, produtoId, quantidade, observacao }).then((r) => r.data),
  removerItem: (itemId: number) => api.delete<Pedido>(`/pedidos/item/${itemId}`).then((r) => r.data),
  fecharMesa: (mesaId: number, formaPagamento: FormaPagamento, desconto?: number, clienteId?: number) => 
    api.post<Venda>("/pedidos/fechar", { mesaId, formaPagamento, desconto, clienteId }).then((r) => r.data),
};
