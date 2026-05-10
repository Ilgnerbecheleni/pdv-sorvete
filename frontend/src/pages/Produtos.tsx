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
import type { Categoria, Produto } from "@/types";
import { ProdutoInput, produtoSchema } from "@/schemas";
import { formatMoney, tipoVendaLabel } from "@/utils/format";

export default function ProdutosPage() {
  const [list, setList] = useState<Produto[]>([]);
  const [cats, setCats] = useState<Categoria[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Produto | null>(null);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProdutoInput>();

  const load = () => {
    setLoading(true);
    produtosService.list(search).then(setList).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => { categoriasService.list().then(setCats).catch(() => {}); }, []);

  const openNew = () => {
    setEditing(null);
    reset({ nome: "", tipoVenda: "UNIDADE", precoVenda: 0, estoqueAtual: 0, estoqueMinimo: 0, controlaEstoque: true, ativo: true });
    setOpen(true);
  };
  const openEdit = (p: Produto) => {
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

  const onSubmit = async (values: ProdutoInput) => {
    const parsed = produtoSchema.safeParse(values);
    if (!parsed.success) { toast.error("Dados inválidos"); return; }
    try {
      if (editing) await produtosService.update(editing.id, parsed.data);
      else await produtosService.create(parsed.data);
      toast.success("Salvo");
      setOpen(false); load();
    } catch (e: any) { toast.error(e.message); }
  };

  const remove = async () => {
    if (!deleteId) return;
    try { await produtosService.remove(deleteId); toast.success("Removido"); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Produtos</h1>
        <Button onClick={openNew}><Plus size={16} /> Novo produto</Button>
      </div>

      <Input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} />

      <Card className="overflow-hidden">
        {loading ? <Loading /> : list.length === 0 ? <EmptyState title="Nenhum produto" /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-2">Nome</th><th>Tipo</th><th>Preço</th><th>Estoque</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-2">
                    <p className="font-medium">{p.nome}</p>
                    {p.codigoBarras && <p className="text-xs text-slate-500">{p.codigoBarras}</p>}
                  </td>
                  <td>{tipoVendaLabel[p.tipoVenda]}</td>
                  <td>{formatMoney(p.precoVenda)}</td>
                  <td>
                    {p.controlaEstoque ? (
                      <Badge tone={p.estoqueAtual <= p.estoqueMinimo ? "warning" : "neutral"}>{p.estoqueAtual}</Badge>
                    ) : <span className="text-xs text-slate-400">não controla</span>}
                  </td>
                  <td><Badge tone={p.ativo ? "success" : "danger"}>{p.ativo ? "ativo" : "inativo"}</Badge></td>
                  <td className="px-2">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(p)} className="rounded bg-brand-50 p-1.5 text-brand-700 hover:bg-brand-100"><Pencil size={14} /></button>
                      <button onClick={() => setDeleteId(p.id)} className="rounded bg-red-50 p-1.5 text-red-700 hover:bg-red-100"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Editar produto" : "Novo produto"} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label="Nome" {...register("nome")} error={errors.nome?.message} />
          <Input label="Código de barras" {...register("codigoBarras")} />
          <Input label="Descrição" {...register("descricao")} />
          <Select label="Categoria" {...register("categoriaId")}>
            <option value="">—</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </Select>
          <Select label="Tipo de venda" {...register("tipoVenda")}>
            <option value="UNIDADE">Unidade</option>
            <option value="KG">Kg</option>
            <option value="LITRO">Litro</option>
          </Select>
          <Input label="Preço de venda" type="number" step="0.01" {...register("precoVenda")} />
          <Input label="Preço de custo" type="number" step="0.01" {...register("precoCusto")} />
          <Input label="Estoque atual" type="number" step="0.001" {...register("estoqueAtual")} />
          <Input label="Estoque mínimo" type="number" step="0.001" {...register("estoqueMinimo")} />
          <Input label="URL da imagem" {...register("imagemUrl")} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("controlaEstoque")} /> Controla estoque</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("ativo")} /> Ativo</label>
          <div className="col-span-full mt-3 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={remove}
        title="Remover produto" message="Tem certeza?" />
    </div>
  );
}
