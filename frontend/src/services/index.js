import { api } from "./api";
export const authService = {
    login: (email, senha) => api.post("/auth/login", { email, senha }).then((r) => r.data),
};
export const dashboardService = {
    dia: () => api.get("/dashboard/dia").then((r) => r.data),
};
export const produtosService = {
    list: (search) => api.get("/produtos", { params: { search } }).then((r) => r.data),
    get: (id) => api.get(`/produtos/${id}`).then((r) => r.data),
    create: (data) => api.post("/produtos", data).then((r) => r.data),
    update: (id, data) => api.put(`/produtos/${id}`, data).then((r) => r.data),
    remove: (id) => api.delete(`/produtos/${id}`).then((r) => r.data),
};
export const categoriasService = {
    list: () => api.get("/categorias").then((r) => r.data),
    create: (data) => api.post("/categorias", data).then((r) => r.data),
    update: (id, data) => api.put(`/categorias/${id}`, data).then((r) => r.data),
    remove: (id) => api.delete(`/categorias/${id}`).then((r) => r.data),
};
export const clientesService = {
    list: () => api.get("/clientes").then((r) => r.data),
    create: (data) => api.post("/clientes", data).then((r) => r.data),
    update: (id, data) => api.put(`/clientes/${id}`, data).then((r) => r.data),
    remove: (id) => api.delete(`/clientes/${id}`).then((r) => r.data),
};
export const vendasService = {
    list: (params) => api.get("/vendas", { params }).then((r) => r.data),
    get: (id) => api.get(`/vendas/${id}`).then((r) => r.data),
    finalizar: (payload) => api.post("/vendas", payload).then((r) => r.data),
    cancelar: (id) => api.post(`/vendas/${id}/cancelar`).then((r) => r.data),
};
export const caixaService = {
    aberto: () => api.get("/caixa/aberto").then((r) => r.data),
    resumo: () => api
        .get("/caixa/resumo")
        .then((r) => r.data),
    abrir: (valorInicial) => api.post("/caixa/abrir", { valorInicial }).then((r) => r.data),
    fechar: (valorFinalInformado) => api.post("/caixa/fechar", { valorFinalInformado }).then((r) => r.data),
};
export const estoqueService = {
    entrada: (produtoId, quantidade, motivo) => api.post("/estoque/entrada", { produtoId, quantidade, motivo }).then((r) => r.data),
    ajuste: (produtoId, quantidade, motivo) => api.post("/estoque/ajuste", { produtoId, quantidade, motivo }).then((r) => r.data),
    historico: (produtoId) => api.get(`/estoque/produto/${produtoId}`).then((r) => r.data),
};
export const configuracoesService = {
    get: () => api.get("/configuracoes").then((r) => r.data),
    update: (data) => api.put("/configuracoes", data).then((r) => r.data),
};
