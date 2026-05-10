import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Loading, EmptyState } from "@/components/ui/Feedback";
import { estoqueService, produtosService } from "@/services";
import type { Produto } from "@/types";
import { formatDateTime, formatQuantity } from "@/utils/format";

export default function EstoquePage() {
  const [list, setList] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [op, setOp] = useState<"entrada" | "ajuste" | null>(null);
  const [produto, setProduto] = useState<Produto | null>(null);
  const [qtd, setQtd] = useState("0");
  const [motivo, setMotivo] = useState("");
  const [history, setHistory] = useState<any[] | null>(null);

  const load = () => { setLoading(true); produtosService.list(search).then((r) => setList(r.filter((p) => p.controlaEstoque))).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [search]);

  const openOp = (kind: "entrada" | "ajuste", p: Produto) => { setOp(kind); setProduto(p); setQtd("0"); setMotivo(""); };
  const submit = async () => {
    if (!produto || !op) return;
    try {
      const q = Number(qtd.replace(",", "."));
      if (op === "entrada") await estoqueService.entrada(produto.id, q, motivo);
      else await estoqueService.ajuste(produto.id, q, motivo);
      toast.success("Movimento registrado"); setOp(null); load();
    } catch (e: any) { toast.error(e.message); }
  };

  const showHistory = async (p: Produto) => {
    setProduto(p);
    try { const h = await estoqueService.historico(p.id); setHistory(h); }
    catch (e: any) { toast.error(e.message); setHistory([]); }
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Estoque</h1>
      <Input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} />

      <Card className="overflow-hidden">
        {loading ? <Loading /> : list.length === 0 ? <EmptyState title="Nenhum produto" /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="px-4 py-2">Produto</th><th>Estoque atual</th><th>Mínimo</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((p) => {
                const baixo = p.estoqueAtual <= p.estoqueMinimo;
                return (
                  <tr key={p.id} className="border-t">
                    <td className="px-4 py-2 font-medium">{p.nome}</td>
                    <td>{formatQuantity(p.estoqueAtual, p.tipoVenda)}</td>
                    <td>{formatQuantity(p.estoqueMinimo, p.tipoVenda)}</td>
                    <td><Badge tone={baixo ? "warning" : "success"}>{baixo ? "Baixo" : "OK"}</Badge></td>
                    <td className="px-2">
                      <div className="flex gap-1">
                        <button onClick={() => openOp("entrada", p)} className="rounded bg-emerald-50 px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-100">Entrada</button>
                        <button onClick={() => openOp("ajuste", p)} className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700 hover:bg-amber-100">Ajuste</button>
                        <button onClick={() => showHistory(p)} className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700 hover:bg-slate-200">Histórico</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={!!op} onClose={() => setOp(null)} title={`${op === "entrada" ? "Entrada" : "Ajuste"} — ${produto?.nome}`}>
        <div className="flex flex-col gap-3">
          <Input label="Quantidade" type="number" step="0.001" value={qtd} onChange={(e) => setQtd(e.target.value)} />
          <Input label="Motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOp(null)}>Cancelar</Button>
            <Button onClick={submit}>Confirmar</Button>
          </div>
        </div>
      </Modal>

      <Modal open={history !== null} onClose={() => setHistory(null)} title={`Histórico — ${produto?.nome}`} size="lg">
        {!history?.length ? <EmptyState title="Sem movimentações" /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="px-2 py-2">Data</th><th>Tipo</th><th>Qtd</th><th>Motivo</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-t"><td className="px-2 py-1.5">{formatDateTime(h.createdAt)}</td><td>{h.tipo}</td><td>{h.quantidade}</td><td>{h.motivo || "-"}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>
    </div>
  );
}
