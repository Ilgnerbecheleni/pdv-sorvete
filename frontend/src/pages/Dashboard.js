import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { dashboardService } from "@/services";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { formatMoney, formaPagamentoLabel } from "@/utils/format";
import { TrendingUp, ShoppingBag, DollarSign, AlertTriangle } from "lucide-react";
export default function DashboardPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        dashboardService.dia().then(setData).catch(() => setData(null)).finally(() => setLoading(false));
    }, []);
    if (loading)
        return _jsx(Loading, {});
    if (!data)
        return _jsx("p", { className: "text-sm text-slate-500", children: "Sem dados." });
    const cards = [
        { label: "Total vendido hoje", value: formatMoney(data.totalVendido), icon: DollarSign, tone: "text-emerald-600" },
        { label: "Vendas hoje", value: data.quantidadeVendas, icon: ShoppingBag, tone: "text-brand-600" },
        { label: "Ticket médio", value: formatMoney(data.ticketMedio), icon: TrendingUp, tone: "text-purple-600" },
        { label: "Estoque baixo", value: data.produtosEstoqueBaixo?.length || 0, icon: AlertTriangle, tone: "text-amber-600" },
    ];
    return (_jsxs("div", { className: "flex flex-col gap-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Dashboard" }), _jsx(Badge, { tone: data.caixaAberto ? "success" : "danger", children: data.caixaAberto ? "Caixa aberto" : "Caixa fechado" })] }), _jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: cards.map((c) => (_jsxs(Card, { className: "p-5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-xs font-medium uppercase tracking-wide text-slate-500", children: c.label }), _jsx(c.icon, { className: c.tone, size: 20 })] }), _jsx("p", { className: "mt-2 text-2xl font-bold", children: c.value })] }, c.label))) }), _jsxs("div", { className: "grid grid-cols-1 gap-4 lg:grid-cols-3", children: [_jsxs(Card, { className: "p-5", children: [_jsx("h3", { className: "mb-3 text-sm font-semibold", children: "Por forma de pagamento" }), _jsxs("ul", { className: "space-y-2 text-sm", children: [_jsxs("li", { className: "flex justify-between", children: [_jsx("span", { children: "Dinheiro" }), _jsx("strong", { children: formatMoney(data.totalDinheiro) })] }), _jsxs("li", { className: "flex justify-between", children: [_jsx("span", { children: "Pix" }), _jsx("strong", { children: formatMoney(data.totalPix) })] }), _jsxs("li", { className: "flex justify-between", children: [_jsx("span", { children: "Cart\u00E3o" }), _jsx("strong", { children: formatMoney(data.totalCartao) })] }), data.porFormaPagamento?.map((p) => (_jsxs("li", { className: "flex justify-between text-slate-500", children: [_jsx("span", { children: formaPagamentoLabel[p.formaPagamento] }), _jsx("span", { children: formatMoney(p.total) })] }, p.formaPagamento)))] })] }), _jsxs(Card, { className: "p-5 lg:col-span-2", children: [_jsx("h3", { className: "mb-3 text-sm font-semibold", children: "Produtos mais vendidos" }), data.maisVendidos?.length ? (_jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "py-1", children: "Produto" }), _jsx("th", { children: "Qtd" }), _jsx("th", { className: "text-right", children: "Total" })] }) }), _jsx("tbody", { children: data.maisVendidos.slice(0, 8).map((p, i) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "py-2", children: p.produto?.nome }), _jsx("td", { children: p.quantidade }), _jsx("td", { className: "text-right", children: formatMoney(p.total) })] }, i))) })] })) : _jsx("p", { className: "text-sm text-slate-500", children: "Sem dados." })] })] }), data.produtosEstoqueBaixo?.length > 0 && (_jsxs(Card, { className: "p-5", children: [_jsx("h3", { className: "mb-3 text-sm font-semibold text-amber-700", children: "Alertas de estoque baixo" }), _jsx("ul", { className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-3", children: data.produtosEstoqueBaixo.map((p) => (_jsxs("li", { className: "flex items-center justify-between rounded-md bg-amber-50 px-3 py-2 text-sm", children: [_jsx("span", { children: p.nome }), _jsxs(Badge, { tone: "warning", children: [p.estoqueAtual, " / min ", p.estoqueMinimo] })] }, p.id))) })] }))] }));
}
