import { jsx as _jsx } from "react/jsx-runtime";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { AppLayout } from "@/layouts/AppLayout";
import LoginPage from "@/pages/Login";
import DashboardPage from "@/pages/Dashboard";
import PdvPage from "@/pages/Pdv";
import VendasPage from "@/pages/Vendas";
import VendaDetalhePage from "@/pages/VendaDetalhe";
import CaixaPage from "@/pages/Caixa";
import ProdutosPage from "@/pages/Produtos";
import CategoriasPage from "@/pages/Categorias";
import ClientesPage from "@/pages/Clientes";
import EstoquePage from "@/pages/Estoque";
import ConfiguracoesPage from "@/pages/Configuracoes";
export const router = createBrowserRouter([
    { path: "/login", element: _jsx(LoginPage, {}) },
    {
        element: _jsx(ProtectedRoute, {}),
        children: [
            {
                element: _jsx(AppLayout, {}),
                children: [
                    { path: "/", element: _jsx(Navigate, { to: "/dashboard", replace: true }) },
                    { path: "/dashboard", element: _jsx(DashboardPage, {}) },
                    { path: "/pdv", element: _jsx(PdvPage, {}) },
                    { path: "/vendas", element: _jsx(VendasPage, {}) },
                    { path: "/vendas/:id", element: _jsx(VendaDetalhePage, {}) },
                    { path: "/caixa", element: _jsx(CaixaPage, {}) },
                    { path: "/produtos", element: _jsx(ProdutosPage, {}) },
                    { path: "/categorias", element: _jsx(CategoriasPage, {}) },
                    { path: "/clientes", element: _jsx(ClientesPage, {}) },
                    { path: "/estoque", element: _jsx(EstoquePage, {}) },
                    { path: "/configuracoes", element: _jsx(ConfiguracoesPage, {}) },
                ],
            },
        ],
    },
    { path: "*", element: _jsx(Navigate, { to: "/dashboard", replace: true }) },
]);
