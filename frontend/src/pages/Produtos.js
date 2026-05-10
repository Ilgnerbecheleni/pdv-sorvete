import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Pencil, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Loading, EmptyState } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { categoriasService, produtosService } from "@/services";
import { produtoSchema } from "@/schemas";
import { formatMoney, tipoVendaLabel } from "@/utils/format";
export default function ProdutosPage() {
    const [list, setList] = useState([]);
    const [cats, setCats] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const load = () => {
        setLoading(true);
        produtosService.list(search).then(setList).finally(() => setLoading(false));
    };
    useEffect(() => { load(); }, [search]);
    useEffect(() => { categoriasService.list().then(setCats).catch(() => { }); }, []);
    const openNew = () => {
        setEditing(null);
        reset({ nome: "", tipoVenda: "UNIDADE", precoVenda: 0, estoqueAtual: 0, estoqueMinimo: 0, controlaEstoque: true, ativo: true });
        setOpen(true);
    };
    const openEdit = (p) => {
        setEditing(p);
        reset({
            nome: p.nome, descricao: p.descricao || "", codigoBarras: p.codigoBarras || "",
            categoriaId: p.categoriaId || undefined, tipoVenda: p.tipoVenda,
            precoVenda: Number(p.precoVenda), precoCusto: p.precoCusto ? Number(p.precoCusto) : undefined,
            estoqueAtual: Number(p.estoqueAtual), estoqueMinimo: Number(p.estoqueMinimo),
            controlaEstoque: p.controlaEstoque, ativo: p.ativo, imagemUrl: p.imagemUrl || "",
        });
        setOpen(true);
    };
    const onSubmit = async (values) => {
        const parsed = produtoSchema.safeParse(values);
        if (!parsed.success) {
            toast.error("Dados inválidos");
            return;
        }
        try {
            if (editing)
                await produtosService.update(editing.id, parsed.data);
            else
                await produtosService.create(parsed.data);
            toast.success("Salvo");
            setOpen(false);
            load();
        }
        catch (e) {
            toast.error(e.message);
        }
    };
    const remove = async () => {
        if (!deleteId)
            return;
        try {
            await produtosService.remove(deleteId);
            toast.success("Removido");
            load();
        }
        catch (e) {
            toast.error(e.message);
        }
    };
    return (_jsxs("div", { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Produtos" }), _jsxs(Button, { onClick: openNew, children: [_jsx(Plus, { size: 16 }), " Novo produto"] })] }), _jsx(Input, { placeholder: "Buscar...", value: search, onChange: (e) => setSearch(e.target.value) }), _jsx(Card, { className: "overflow-hidden", children: loading ? _jsx(Loading, {}) : list.length === 0 ? _jsx(EmptyState, { title: "Nenhum produto" }) : (_jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2", children: "Nome" }), _jsx("th", { children: "Tipo" }), _jsx("th", { children: "Pre\u00E7o" }), _jsx("th", { children: "Estoque" }), _jsx("th", { children: "Status" }), _jsx("th", {})] }) }), _jsx("tbody", { children: list.map((p) => (_jsxs("tr", { className: "border-t", children: [_jsxs("td", { className: "px-4 py-2", children: [_jsx("p", { className: "font-medium", children: p.nome }), p.codigoBarras && _jsx("p", { className: "text-xs text-slate-500", children: p.codigoBarras })] }), _jsx("td", { children: tipoVendaLabel[p.tipoVenda] }), _jsx("td", { children: formatMoney(p.precoVenda) }), _jsx("td", { children: p.controlaEstoque ? (_jsx(Badge, { tone: p.estoqueAtual <= p.estoqueMinimo ? "warning" : "neutral", children: p.estoqueAtual })) : _jsx("span", { className: "text-xs text-slate-400", children: "n\u00E3o controla" }) }), _jsx("td", { children: _jsx(Badge, { tone: p.ativo ? "success" : "danger", children: p.ativo ? "ativo" : "inativo" }) }), _jsx("td", { className: "px-2", children: _jsxs("div", { className: "flex gap-1", children: [_jsx("button", { onClick: () => openEdit(p), className: "rounded bg-brand-50 p-1.5 text-brand-700 hover:bg-brand-100", children: _jsx(Pencil, { size: 14 }) }), _jsx("button", { onClick: () => setDeleteId(p.id), className: "rounded bg-red-50 p-1.5 text-red-700 hover:bg-red-100", children: _jsx(Trash2, { size: 14 }) })] }) })] }, p.id))) })] })) }), _jsx(Modal, { open: open, onClose: () => setOpen(false), title: editing ? "Editar produto" : "Novo produto", size: "lg", children: _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [_jsx(Input, { label: "Nome", ...register("nome"), error: errors.nome?.message }), _jsx(Input, { label: "C\u00F3digo de barras", ...register("codigoBarras") }), _jsx(Input, { label: "Descri\u00E7\u00E3o", ...register("descricao") }), _jsxs(Select, { label: "Categoria", ...register("categoriaId"), children: [_jsx("option", { value: "", children: "\u2014" }), cats.map((c) => _jsx("option", { value: c.id, children: c.nome }, c.id))] }), _jsxs(Select, { label: "Tipo de venda", ...register("tipoVenda"), children: [_jsx("option", { value: "UNIDADE", children: "Unidade" }), _jsx("option", { value: "KG", children: "Kg" }), _jsx("option", { value: "LITRO", children: "Litro" })] }), _jsx(Input, { label: "Pre\u00E7o de venda", type: "number", step: "0.01", ...register("precoVenda") }), _jsx(Input, { label: "Pre\u00E7o de custo", type: "number", step: "0.01", ...register("precoCusto") }), _jsx(Input, { label: "Estoque atual", type: "number", step: "0.001", ...register("estoqueAtual") }), _jsx(Input, { label: "Estoque m\u00EDnimo", type: "number", step: "0.001", ...register("estoqueMinimo") }), _jsx(Input, { label: "URL da imagem", ...register("imagemUrl") }), _jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", ...register("controlaEstoque") }), " Controla estoque"] }), _jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", ...register("ativo") }), " Ativo"] }), _jsxs("div", { className: "col-span-full mt-3 flex justify-end gap-2", children: [_jsx(Button, { type: "button", variant: "secondary", onClick: () => setOpen(false), children: "Cancelar" }), _jsx(Button, { type: "submit", children: "Salvar" })] })] }) }), _jsx(ConfirmDialog, { open: !!deleteId, onClose: () => setDeleteId(null), onConfirm: remove, title: "Remover produto", message: "Tem certeza?" })] }));
}
