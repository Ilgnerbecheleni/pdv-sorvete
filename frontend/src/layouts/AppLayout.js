import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, Receipt, Wallet, Package, Tags, Users, Boxes, Settings, LogOut, } from "lucide-react";
import clsx from "clsx";
import { useEffect } from "react";
import { useAuth } from "@/stores/auth";
import { useCaixa } from "@/stores/caixa";
import { Badge } from "@/components/ui/Badge";
const items = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/pdv", label: "PDV", icon: ShoppingCart },
    { to: "/vendas", label: "Vendas", icon: Receipt },
    { to: "/caixa", label: "Caixa", icon: Wallet },
    { to: "/produtos", label: "Produtos", icon: Package },
    { to: "/categorias", label: "Categorias", icon: Tags },
    { to: "/clientes", label: "Clientes", icon: Users },
    { to: "/estoque", label: "Estoque", icon: Boxes },
    { to: "/configuracoes", label: "Configurações", icon: Settings },
];
export function AppLayout() {
    const { user, logout } = useAuth();
    const { caixa, refresh } = useCaixa();
    const navigate = useNavigate();
    useEffect(() => {
        refresh();
    }, [refresh]);
    const handleLogout = () => {
        logout();
        navigate("/login");
    };
    return (_jsxs("div", { className: "flex h-screen w-full bg-slate-50", children: [_jsxs("aside", { className: "flex w-60 flex-col border-r border-slate-200 bg-white", children: [_jsxs("div", { className: "flex h-14 items-center border-b border-slate-200 px-5", children: [_jsx("span", { className: "text-lg font-bold text-brand-600", children: "PDV" }), _jsx("span", { className: "ml-1 text-sm text-slate-500", children: "System" })] }), _jsx("nav", { className: "flex-1 overflow-y-auto p-3", children: items.map((it) => (_jsxs(NavLink, { to: it.to, className: ({ isActive }) => clsx("mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors", isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"), children: [_jsx(it.icon, { size: 18 }), it.label] }, it.to))) })] }), _jsxs("div", { className: "flex flex-1 flex-col overflow-hidden", children: [_jsxs("header", { className: "flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6", children: [_jsx("div", { className: "flex items-center gap-3", children: _jsx(Badge, { tone: caixa?.status === "ABERTO" ? "success" : "danger", children: caixa?.status === "ABERTO" ? "Caixa aberto" : "Caixa fechado" }) }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("span", { className: "text-sm text-slate-600", children: ["Ol\u00E1, ", _jsx("strong", { className: "text-slate-900", children: user?.nome || user?.email })] }), _jsxs("button", { onClick: handleLogout, className: "inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100", children: [_jsx(LogOut, { size: 14 }), " Sair"] })] })] }), _jsx("main", { className: "flex-1 overflow-y-auto p-6", children: _jsx(Outlet, {}) })] })] }));
}
