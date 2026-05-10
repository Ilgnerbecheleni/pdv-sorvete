import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, Trash2, Plus, Minus, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { produtosService, vendasService } from "@/services";
import { useCart } from "@/stores/cart";
import { useCaixa } from "@/stores/caixa";
import { formatMoney, formatQuantity, formaPagamentoLabel, formasPagamento, tipoVendaLabel } from "@/utils/format";
export default function PdvPage() {
    const [search, setSearch] = useState("");
    const [produtos, setProdutos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pesoProduto, setPesoProduto] = useState(null);
    const [pesoValue, setPesoValue] = useState("");
    const [confirmClear, setConfirmClear] = useState(false);
    const [success, setSuccess] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const cart = useCart();
    const { caixa, refresh: refreshCaixa } = useCaixa();
    const navigate = useNavigate();
    useEffect(() => { refreshCaixa(); }, [refreshCaixa]);
    useEffect(() => {
        setLoading(true);
        const t = setTimeout(() => {
            produtosService.list(search).then(setProdutos).catch(() => setProdutos([])).finally(() => setLoading(false));
        }, 250);
        return () => clearTimeout(t);
    }, [search]);
    const subtotal = cart.subtotal();
    const total = cart.total();
    const handleAdd = (p) => {
        if (p.tipoVenda === "KG" || p.tipoVenda === "LITRO") {
            setPesoProduto(p);
            setPesoValue("");
            return;
        }
        cart.add(p, 1);
    };
    const confirmarPeso = () => {
        if (!pesoProduto)
            return;
        const v = Number(pesoValue.replace(",", "."));
        if (!v || v <= 0) {
            toast.error("Informe uma quantidade válida");
            return;
        }
        cart.add(pesoProduto, v);
        setPesoProduto(null);
    };
    const finalizar = async () => {
        if (caixa?.status !== "ABERTO") {
            toast.error("Caixa fechado. Abra o caixa antes de vender.");
            return;
        }
        if (!cart.items.length) {
            toast.error("Carrinho vazio");
            return;
        }
        setSubmitting(true);
        try {
            const venda = await vendasService.finalizar({
                clienteId: cart.clienteId,
                desconto: cart.desconto,
                formaPagamento: cart.formaPagamento,
                itens: cart.items.map((i) => ({ produtoId: i.produto.id, quantidade: i.quantidade })),
            });
            setSuccess({ id: venda.id });
            cart.clear();
            refreshCaixa();
        }
        catch (e) {
            toast.error(e.message || "Erro ao finalizar venda");
        }
        finally {
            setSubmitting(false);
        }
    };
    const caixaFechado = caixa?.status !== "ABERTO";
    return (_jsxs("div", { className: "grid h-full grid-cols-1 gap-4 lg:grid-cols-[1fr_420px]", children: [_jsxs("div", { className: "flex flex-col gap-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("h1", { className: "text-2xl font-bold", children: "PDV" }), _jsx(Badge, { tone: caixaFechado ? "danger" : "success", children: caixaFechado ? "Caixa fechado" : "Caixa aberto" }), caixaFechado && _jsx(Link, { to: "/caixa", className: "text-sm text-brand-600 hover:underline", children: "Abrir caixa" })] }), _jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400", size: 16 }), _jsx("input", { autoFocus: true, placeholder: "Buscar produto por nome ou c\u00F3digo de barras...", value: search, onChange: (e) => setSearch(e.target.value), className: "h-12 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 xl:grid-cols-4", children: [loading && _jsx("p", { className: "col-span-full text-sm text-slate-500", children: "Buscando..." }), !loading && produtos.length === 0 && _jsx("p", { className: "col-span-full text-sm text-slate-500", children: "Nenhum produto." }), produtos.map((p) => {
                                const semEstoque = p.controlaEstoque && p.estoqueAtual <= 0;
                                return (_jsxs("button", { onClick: () => handleAdd(p), disabled: semEstoque || caixaFechado, className: "flex flex-col rounded-lg border border-slate-200 bg-white p-3 text-left transition hover:border-brand-500 hover:shadow disabled:opacity-50", children: [_jsx("span", { className: "line-clamp-2 text-sm font-medium", children: p.nome }), _jsx("span", { className: "mt-1 text-xs text-slate-500", children: tipoVendaLabel[p.tipoVenda] }), _jsx("span", { className: "mt-2 text-base font-bold text-brand-700", children: formatMoney(p.precoVenda) }), p.controlaEstoque && (_jsxs("span", { className: "text-xs text-slate-400", children: ["Estoque: ", p.estoqueAtual] }))] }, p.id));
                            })] })] }), _jsxs("div", { className: "flex flex-col rounded-lg border border-slate-200 bg-white shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-4 py-3", children: [_jsxs("h2", { className: "font-semibold", children: ["Carrinho (", cart.items.length, ")"] }), cart.items.length > 0 && (_jsx("button", { onClick: () => setConfirmClear(true), className: "text-xs text-red-600 hover:underline", children: "Limpar" }))] }), _jsxs("div", { className: "flex-1 divide-y overflow-y-auto", children: [cart.items.length === 0 && _jsx("p", { className: "p-4 text-sm text-slate-500", children: "Adicione produtos para iniciar a venda." }), cart.items.map((i) => (_jsxs("div", { className: "flex items-start gap-2 p-3", children: [_jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "text-sm font-medium", children: i.produto.nome }), _jsxs("p", { className: "text-xs text-slate-500", children: [formatQuantity(i.quantidade, i.produto.tipoVenda), " \u00D7 ", formatMoney(i.produto.precoVenda)] }), _jsx("p", { className: "text-sm font-semibold text-brand-700", children: formatMoney(i.quantidade * Number(i.produto.precoVenda)) })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { onClick: () => cart.setQuantidade(i.produto.id, i.produto.tipoVenda === "UNIDADE" ? i.quantidade - 1 : Math.max(0, i.quantidade - 0.1)), className: "rounded bg-slate-100 p-1 hover:bg-slate-200", children: _jsx(Minus, { size: 14 }) }), _jsx("button", { onClick: () => cart.setQuantidade(i.produto.id, i.produto.tipoVenda === "UNIDADE" ? i.quantidade + 1 : i.quantidade + 0.1), className: "rounded bg-slate-100 p-1 hover:bg-slate-200", children: _jsx(Plus, { size: 14 }) }), _jsx("button", { onClick: () => cart.remove(i.produto.id), className: "rounded bg-red-50 p-1 text-red-600 hover:bg-red-100", children: _jsx(Trash2, { size: 14 }) })] })] }, i.produto.id)))] }), _jsxs("div", { className: "border-t p-4", children: [_jsxs("div", { className: "mb-3 grid grid-cols-2 gap-2", children: [_jsx(Input, { label: "Desconto", type: "number", step: "0.01", min: 0, value: cart.desconto, onChange: (e) => cart.setDesconto(Number(e.target.value)) }), _jsx(Select, { label: "Pagamento", value: cart.formaPagamento, onChange: (e) => cart.setFormaPagamento(e.target.value), children: formasPagamento.map((f) => _jsx("option", { value: f, children: formaPagamentoLabel[f] }, f)) })] }), _jsxs("div", { className: "mb-3 space-y-1 text-sm", children: [_jsxs("div", { className: "flex justify-between text-slate-600", children: [_jsx("span", { children: "Subtotal" }), _jsx("span", { children: formatMoney(subtotal) })] }), _jsxs("div", { className: "flex justify-between text-slate-600", children: [_jsx("span", { children: "Desconto" }), _jsxs("span", { children: ["- ", formatMoney(cart.desconto)] })] }), _jsxs("div", { className: "mt-2 flex justify-between border-t pt-2 text-lg font-bold", children: [_jsx("span", { children: "Total" }), _jsx("span", { className: "text-brand-700", children: formatMoney(total) })] })] }), _jsx(Button, { size: "xl", variant: "success", className: "w-full", disabled: !cart.items.length || caixaFechado, loading: submitting, onClick: finalizar, children: "Finalizar venda" })] })] }), _jsxs(Modal, { open: !!pesoProduto, onClose: () => setPesoProduto(null), title: `Quantidade — ${pesoProduto?.nome}`, size: "sm", children: [_jsxs("p", { className: "mb-3 text-sm text-slate-600", children: ["Tipo: ", _jsx("strong", { children: pesoProduto && tipoVendaLabel[pesoProduto.tipoVenda] }), " \u00B7 Pre\u00E7o: ", pesoProduto && formatMoney(pesoProduto.precoVenda)] }), _jsx(Input, { autoFocus: true, label: pesoProduto?.tipoVenda === "KG" ? "Peso (kg)" : "Volume (L)", type: "number", step: "0.001", min: 0, value: pesoValue, onChange: (e) => setPesoValue(e.target.value), onKeyDown: (e) => e.key === "Enter" && confirmarPeso() }), _jsxs("div", { className: "mt-4 flex justify-end gap-2", children: [_jsx(Button, { variant: "secondary", onClick: () => setPesoProduto(null), children: "Cancelar" }), _jsx(Button, { onClick: confirmarPeso, children: "Adicionar" })] })] }), _jsx(ConfirmDialog, { open: confirmClear, onClose: () => setConfirmClear(false), onConfirm: () => cart.clear(), title: "Limpar carrinho", message: "Tem certeza que deseja remover todos os itens?" }), _jsx(Modal, { open: !!success, onClose: () => { setSuccess(null); }, title: "Venda finalizada!", size: "sm", children: _jsxs("div", { className: "flex flex-col items-center gap-3 py-2 text-center", children: [_jsxs("div", { className: "flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700", children: [_jsx(X, { size: 0 }), "\u2713"] }), _jsx("p", { className: "text-sm text-slate-600", children: "Venda registrada com sucesso." }), _jsxs("div", { className: "mt-2 flex gap-2", children: [_jsx(Button, { variant: "secondary", onClick: () => { setSuccess(null); navigate(`/vendas/${success?.id}`); }, children: "Ver detalhes" }), _jsx(Button, { onClick: () => setSuccess(null), children: "Nova venda" })] })] }) })] }));
}
