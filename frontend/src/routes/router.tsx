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
import MesasPage from "@/pages/Mesas";
import PedidoMesaPage from "@/pages/PedidoMesa";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/", element: <Navigate to="/dashboard" replace /> },
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/pdv", element: <PdvPage /> },
          { path: "/vendas", element: <VendasPage /> },
          { path: "/vendas/:id", element: <VendaDetalhePage /> },
          { path: "/caixa", element: <CaixaPage /> },
          { path: "/produtos", element: <ProdutosPage /> },
          { path: "/categorias", element: <CategoriasPage /> },
          { path: "/clientes", element: <ClientesPage /> },
          { path: "/estoque", element: <EstoquePage /> },
          { path: "/mesas", element: <MesasPage /> },
          { path: "/mesas/:id", element: <PedidoMesaPage /> },
          { path: "/configuracoes", element: <ConfiguracoesPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);
