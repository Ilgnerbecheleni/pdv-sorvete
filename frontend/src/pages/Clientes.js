import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Pencil, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Loading, EmptyState } from "@/components/ui/Feedback";
import { clientesService } from "@/services";
import { clienteSchema } from "@/schemas";
export default function ClientesPage() {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const load = () => { setLoading(true); clientesService.list().then(setList).finally(() => setLoading(false)); };
    useEffect(() => { load(); }, []);
    const openNew = () => { setEditing(null); reset({ nome: "", ativo: true }); setOpen(true); };
    const openEdit = (c) => { setEditing(c); reset({ nome: c.nome, telefone: c.telefone || "", email: c.email || "", documento: c.documento || "", endereco: c.endereco || "", ativo: c.ativo }); setOpen(true); };
    const onSubmit = async (values) => {
        const parsed = clienteSchema.safeParse(values);
        if (!parsed.success)
            return toast.error("Dados inválidos");
        try {
            if (editing)
                await clientesService.update(editing.id, parsed.data);
            else
                await clientesService.create(parsed.data);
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
            await clientesService.remove(deleteId);
            toast.success("Removido");
            load();
        }
        catch (e) {
            toast.error(e.message);
        }
    };
    return (_jsxs("div", { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Clientes" }), _jsxs(Button, { onClick: openNew, children: [_jsx(Plus, { size: 16 }), " Novo cliente"] })] }), _jsx(Card, { className: "overflow-hidden", children: loading ? _jsx(Loading, {}) : list.length === 0 ? _jsx(EmptyState, { title: "Nenhum cliente" }) : (_jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-left text-xs uppercase text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2", children: "Nome" }), _jsx("th", { children: "Telefone" }), _jsx("th", { children: "Documento" }), _jsx("th", { children: "Status" }), _jsx("th", {})] }) }), _jsx("tbody", { children: list.map((c) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-4 py-2 font-medium", children: c.nome }), _jsx("td", { children: c.telefone || "-" }), _jsx("td", { children: c.documento || "-" }), _jsx("td", { children: _jsx(Badge, { tone: c.ativo ? "success" : "danger", children: c.ativo ? "ativo" : "inativo" }) }), _jsx("td", { className: "px-2", children: _jsxs("div", { className: "flex gap-1", children: [_jsx("button", { onClick: () => openEdit(c), className: "rounded bg-brand-50 p-1.5 text-brand-700 hover:bg-brand-100", children: _jsx(Pencil, { size: 14 }) }), _jsx("button", { onClick: () => setDeleteId(c.id), className: "rounded bg-red-50 p-1.5 text-red-700 hover:bg-red-100", children: _jsx(Trash2, { size: 14 }) })] }) })] }, c.id))) })] })) }), _jsx(Modal, { open: open, onClose: () => setOpen(false), title: editing ? "Editar cliente" : "Novo cliente", size: "lg", children: _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [_jsx(Input, { label: "Nome", ...register("nome"), error: errors.nome?.message }), _jsx(Input, { label: "Telefone", ...register("telefone") }), _jsx(Input, { label: "E-mail", type: "email", ...register("email"), error: errors.email?.message }), _jsx(Input, { label: "Documento", ...register("documento") }), _jsx(Input, { label: "Endere\u00E7o", className: "sm:col-span-2", ...register("endereco") }), _jsxs("label", { className: "flex items-center gap-2 text-sm sm:col-span-2", children: [_jsx("input", { type: "checkbox", ...register("ativo") }), " Ativo"] }), _jsxs("div", { className: "col-span-full mt-2 flex justify-end gap-2", children: [_jsx(Button, { type: "button", variant: "secondary", onClick: () => setOpen(false), children: "Cancelar" }), _jsx(Button, { type: "submit", children: "Salvar" })] })] }) }), _jsx(ConfirmDialog, { open: !!deleteId, onClose: () => setDeleteId(null), onConfirm: remove, title: "Remover", message: "Confirmar?" })] }));
}
