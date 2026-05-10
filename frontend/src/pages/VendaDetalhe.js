import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { vendasService } from "@/services";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { formatMoney, formatDateTime, formaPagamentoLabel, formatQuantity } from "@/utils/format";
export default function VendaDetalhePage() {
    const { id } = useParams();
    const [v, setV] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (!id)
            return;
        vendasService.get(Number(id)).then(setV).finally(() => setLoading(false));
    }, [id]);
    if (loading)
        return _jsx(Loading, {});
    if (!v)
        return _jsx("p", { children: "Venda n\u00E3o encontrada." });
    return (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(Link, { to: "/vendas", className: "text-sm text-brand-600 hover:underline", children: "\u2190 Voltar" }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h1", { className: "text-2xl font-bold", children: ["Venda #", v.numero || v.id] }), _jsx(Badge, { tone: v.status === "FINALIZADA" ? "success" : "danger", children: v.status })] }), _jsxs(Card, { className: "grid grid-cols-2 gap-4 p-5 sm:grid-cols-4", children: [_jsx(Info, { label: "Data", value: formatDateTime(v.createdAt) }), _jsx(Info, { label: "Operador", value: v.operador?.nome || "-" }), _jsx(Info, { label: "Cliente", value: v.cliente?.nome || "-" }), _jsx(Info, { label: "Pagamento", value: formaPagamentoLabel[v.formaPagamento] })] }), _jsx(Card, { className: "overflow-hidden", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2", children: "Produto" }), _jsx("th", { children: "Qtd" }), _jsx("th", { children: "Unit\u00E1rio" }), _jsx("th", { className: "text-right", children: "Total" })] }) }), _jsx("tbody", { children: v.itens?.map((i) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-4 py-2", children: i.produto?.nome || `#${i.produtoId}` }), _jsx("td", { children: i.produto ? formatQuantity(i.quantidade, i.produto.tipoVenda) : i.quantidade }), _jsx("td", { children: formatMoney(i.precoUnitario) }), _jsx("td", { className: "text-right", children: formatMoney(i.total) })] }, i.id))) })] }) }), _jsxs(Card, { className: "ml-auto w-full max-w-xs p-5", children: [_jsx(Row, { label: "Subtotal", value: formatMoney(v.subtotal) }), _jsx(Row, { label: "Desconto", value: `- ${formatMoney(v.desconto)}` }), _jsx("div", { className: "mt-2 border-t pt-2", children: _jsx(Row, { label: "Total", value: formatMoney(v.total), bold: true }) })] })] }));
}
const Info = ({ label, value }) => (_jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: label }), _jsx("p", { className: "text-sm font-medium", children: value })] }));
const Row = ({ label, value, bold }) => (_jsxs("div", { className: `flex justify-between text-sm ${bold ? "text-base font-bold" : ""}`, children: [_jsx("span", { children: label }), _jsx("span", { children: value })] }));
