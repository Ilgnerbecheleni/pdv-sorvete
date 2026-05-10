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
import type { Cliente } from "@/types";
import { ClienteInput, clienteSchema } from "@/schemas";

export default function ClientesPage() {
  const [list, setList] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Cliente | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ClienteInput>();

  const load = () => { setLoading(true); clientesService.list().then(setList).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); reset({ nome: "", ativo: true }); setOpen(true); };
  const openEdit = (c: Cliente) => { setEditing(c); reset({ nome: c.nome, telefone: c.telefone || "", email: c.email || "", documento: c.documento || "", endereco: c.endereco || "", ativo: c.ativo }); setOpen(true); };

  const onSubmit = async (values: ClienteInput) => {
    const parsed = clienteSchema.safeParse(values);
    if (!parsed.success) return toast.error("Dados inválidos");
    try {
      if (editing) await clientesService.update(editing.id, parsed.data);
      else await clientesService.create(parsed.data);
      toast.success("Salvo"); setOpen(false); load();
    } catch (e: any) { toast.error(e.message); }
  };
  const remove = async () => {
    if (!deleteId) return;
    try { await clientesService.remove(deleteId); toast.success("Removido"); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clientes</h1>
        <Button onClick={openNew}><Plus size={16} /> Novo cliente</Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? <Loading /> : list.length === 0 ? <EmptyState title="Nenhum cliente" /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="px-4 py-2">Nome</th><th>Telefone</th><th>Documento</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="px-4 py-2 font-medium">{c.nome}</td>
                  <td>{c.telefone || "-"}</td>
                  <td>{c.documento || "-"}</td>
                  <td><Badge tone={c.ativo ? "success" : "danger"}>{c.ativo ? "ativo" : "inativo"}</Badge></td>
                  <td className="px-2"><div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="rounded bg-brand-50 p-1.5 text-brand-700 hover:bg-brand-100"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteId(c.id)} className="rounded bg-red-50 p-1.5 text-red-700 hover:bg-red-100"><Trash2 size={14} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Editar cliente" : "Novo cliente"} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label="Nome" {...register("nome")} error={errors.nome?.message} />
          <Input label="Telefone" {...register("telefone")} />
          <Input label="E-mail" type="email" {...register("email")} error={errors.email?.message} />
          <Input label="Documento" {...register("documento")} />
          <Input label="Endereço" className="sm:col-span-2" {...register("endereco")} />
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" {...register("ativo")} /> Ativo</label>
          <div className="col-span-full mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={remove} title="Remover" message="Confirmar?" />
    </div>
  );
}
