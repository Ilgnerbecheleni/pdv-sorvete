import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Loading, EmptyState } from "@/components/ui/Feedback";
import { estoqueService, produtosService } from "@/services";
import { formatDateTime, formatQuantity } from "@/utils/format";
export default function EstoquePage() {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [op, setOp] = useState(null);
    const [produto, setProduto] = useState(null);
    const [qtd, setQtd] = useState("0");
    const [motivo, setMotivo] = useState("");
    const [history, setHistory] = useState(null);
    const load = () => { setLoading(true); produtosService.list(search).then((r) => setList(r.filter((p) => p.controlaEstoque))).finally(() => setLoading(false)); };
    useEffect(() => { load(); }, [search]);
    const openOp = (kind, p) => { setOp(kind); setProduto(p); setQtd("0"); setMotivo(""); };
    const submit = async () => {
        if (!produto || !op)
            return;
        try {
            const q = Number(qtd.replace(",", "."));
            if (op === "entrada")
                await estoqueService.entrada(produto.id, q, motivo);
            else
                await estoqueService.ajuste(produto.id, q, motivo);
            toast.success("Movimento registrado");
            setOp(null);
            load();
        }
        catch (e) {
            toast.error(e.message);
        }
    };
    const showHistory = async (p) => {
        setProduto(p);
        try {
            const h = await estoqueService.historico(p.id);
            setHistory(h);
        }
        catch (e) {
            toast.error(e.message);
            setHistory([]);
        }
    };
    return (_jsxs("div", { className: "flex flex-col gap-5", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Estoque" }), _jsx(Input, { placeholder: "Buscar...", value: search, onChange: (e) => setSearch(e.target.value) }), _jsx(Card, { className: "overflow-hidden", children: loading ? _jsx(Loading, {}) : list.length === 0 ? _jsx(EmptyState, { title: "Nenhum produto" }) : (_jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2", children: "Produto" }), _jsx("th", { children: "Estoque atual" }), _jsx("th", { children: "M\u00EDnimo" }), _jsx("th", { children: "Status" }), _jsx("th", {})] }) }), _jsx("tbody", { children: list.map((p) => {
                                const baixo = p.estoqueAtual <= p.estoqueMinimo;
                                return (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-4 py-2 font-medium", children: p.nome }), _jsx("td", { children: formatQuantity(p.estoqueAtual, p.tipoVenda) }), _jsx("td", { children: formatQuantity(p.estoqueMinimo, p.tipoVenda) }), _jsx("td", { children: _jsx(Badge, { tone: baixo ? "warning" : "success", children: baixo ? "Baixo" : "OK" }) }), _jsx("td", { className: "px-2", children: _jsxs("div", { className: "flex gap-1", children: [_jsx("button", { onClick: () => openOp("entrada", p), className: "rounded bg-emerald-50 px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-100", children: "Entrada" }), _jsx("button", { onClick: () => openOp("ajuste", p), className: "rounded bg-amber-50 px-2 py-1 text-xs text-amber-700 hover:bg-amber-100", children: "Ajuste" }), _jsx("button", { onClick: () => showHistory(p), className: "rounded bg-slate-100 px-2 py-1 text-xs text-slate-700 hover:bg-slate-200", children: "Hist\u00F3rico" })] }) })] }, p.id));
                            }) })] })) }), _jsx(Modal, { open: !!op, onClose: () => setOp(null), title: `${op === "entrada" ? "Entrada" : "Ajuste"} — ${produto?.nome}`, children: _jsxs("div", { className: "flex flex-col gap-3", children: [_jsx(Input, { label: "Quantidade", type: "number", step: "0.001", value: qtd, onChange: (e) => setQtd(e.target.value) }), _jsx(Input, { label: "Motivo", value: motivo, onChange: (e) => setMotivo(e.target.value) }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx(Button, { variant: "secondary", onClick: () => setOp(null), children: "Cancelar" }), _jsx(Button, { onClick: submit, children: "Confirmar" })] })] }) }), _jsx(Modal, { open: history !== null, onClose: () => setHistory(null), title: `Histórico — ${produto?.nome}`, size: "lg", children: !history?.length ? _jsx(EmptyState, { title: "Sem movimenta\u00E7\u00F5es" }) : (_jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-2 py-2", children: "Data" }), _jsx("th", { children: "Tipo" }), _jsx("th", { children: "Qtd" }), _jsx("th", { children: "Motivo" })] }) }), _jsx("tbody", { children: history.map((h) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-2 py-1.5", children: formatDateTime(h.createdAt) }), _jsx("td", { children: h.tipo }), _jsx("td", { children: h.quantidade }), _jsx("td", { children: h.motivo || "-" })] }, h.id))) })] })) })] }));
}
