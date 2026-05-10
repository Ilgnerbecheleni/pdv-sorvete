import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { vendasService } from "@/services";
import { Card } from "@/components/ui/Card";
import { Loading, EmptyState } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatMoney, formatDateTime, formaPagamentoLabel } from "@/utils/format";
export default function VendasPage() {
    const [vendas, setVendas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [de, setDe] = useState("");
    const [ate, setAte] = useState("");
    const [cancelId, setCancelId] = useState(null);
    const load = () => {
        setLoading(true);
        vendasService.list({ de: de || undefined, ate: ate || undefined })
            .then(setVendas).catch(() => setVendas([])).finally(() => setLoading(false));
    };
    useEffect(() => { load(); }, []);
    const cancelar = async () => {
        if (!cancelId)
            return;
        try {
            await vendasService.cancelar(cancelId);
            toast.success("Venda cancelada");
            load();
        }
        catch (e) {
            toast.error(e.message);
        }
    };
    return (_jsxs("div", { className: "flex flex-col gap-5", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Vendas" }), _jsxs(Card, { className: "flex flex-wrap items-end gap-3 p-4", children: [_jsx(Input, { label: "De", type: "date", value: de, onChange: (e) => setDe(e.target.value) }), _jsx(Input, { label: "At\u00E9", type: "date", value: ate, onChange: (e) => setAte(e.target.value) }), _jsx(Button, { onClick: load, children: "Filtrar" })] }), _jsx(Card, { className: "overflow-hidden", children: loading ? _jsx(Loading, {}) : vendas.length === 0 ? _jsx(EmptyState, { title: "Nenhuma venda encontrada" }) : (_jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2", children: "#" }), _jsx("th", { children: "Data" }), _jsx("th", { children: "Operador" }), _jsx("th", { children: "Cliente" }), _jsx("th", { children: "Pagamento" }), _jsx("th", { children: "Total" }), _jsx("th", { children: "Status" }), _jsx("th", {})] }) }), _jsx("tbody", { children: vendas.map((v) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-4 py-2 font-mono", children: v.numero || v.id }), _jsx("td", { children: formatDateTime(v.createdAt) }), _jsx("td", { children: v.operador?.nome || "-" }), _jsx("td", { children: v.cliente?.nome || "-" }), _jsx("td", { children: formaPagamentoLabel[v.formaPagamento] }), _jsx("td", { children: formatMoney(v.total) }), _jsx("td", { children: _jsx(Badge, { tone: v.status === "FINALIZADA" ? "success" : "danger", children: v.status }) }), _jsx("td", { className: "px-2", children: _jsxs("div", { className: "flex gap-1", children: [_jsx(Link, { to: `/vendas/${v.id}`, className: "rounded bg-brand-50 px-2 py-1 text-xs text-brand-700 hover:bg-brand-100", children: "Ver" }), v.status === "FINALIZADA" && (_jsx("button", { onClick: () => setCancelId(v.id), className: "rounded bg-red-50 px-2 py-1 text-xs text-red-700 hover:bg-red-100", children: "Cancelar" }))] }) })] }, v.id))) })] })) }), _jsx(ConfirmDialog, { open: !!cancelId, onClose: () => setCancelId(null), onConfirm: cancelar, title: "Cancelar venda", message: "Esta a\u00E7\u00E3o n\u00E3o pode ser desfeita. Confirma o cancelamento?", confirmLabel: "Cancelar venda" })] }));
}
