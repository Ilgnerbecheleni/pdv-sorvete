import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { vendasService } from "@/services";
import type { Venda } from "@/types";
import { Card } from "@/components/ui/Card";
import { Loading, EmptyState } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatMoney, formatDateTime, formaPagamentoLabel } from "@/utils/format";

export default function VendasPage() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [loading, setLoading] = useState(true);
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [cancelId, setCancelId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    vendasService.list({ de: de || undefined, ate: ate || undefined })
      .then(setVendas).catch(() => setVendas([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const cancelar = async () => {
    if (!cancelId) return;
    try {
      await vendasService.cancelar(cancelId);
      toast.success("Venda cancelada");
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Vendas</h1>

      <Card className="flex flex-wrap items-end gap-3 p-4">
        <Input label="De" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
        <Input label="Até" type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
        <Button onClick={load}>Filtrar</Button>
      </Card>

      <Card className="overflow-hidden">
        {loading ? <Loading /> : vendas.length === 0 ? <EmptyState title="Nenhuma venda encontrada" /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">#</th>
                <th>Data</th>
                <th>Operador</th>
                <th>Cliente</th>
                <th>Pagamento</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {vendas.map((v) => (
                <tr key={v.id} className="border-t">
                  <td className="px-4 py-2 font-mono">{v.numero || v.id}</td>
                  <td>{formatDateTime(v.createdAt)}</td>
                  <td>{v.operador?.nome || "-"}</td>
                  <td>{v.cliente?.nome || "-"}</td>
                  <td>{formaPagamentoLabel[v.formaPagamento]}</td>
                  <td>{formatMoney(v.total)}</td>
                  <td><Badge tone={v.status === "FINALIZADA" ? "success" : "danger"}>{v.status}</Badge></td>
                  <td className="px-2">
                    <div className="flex gap-1">
                      <Link to={`/vendas/${v.id}`} className="rounded bg-brand-50 px-2 py-1 text-xs text-brand-700 hover:bg-brand-100">Ver</Link>
                      {v.status === "FINALIZADA" && (
                        <button onClick={() => setCancelId(v.id)} className="rounded bg-red-50 px-2 py-1 text-xs text-red-700 hover:bg-red-100">Cancelar</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={cancelar}
        title="Cancelar venda"
        message="Esta ação não pode ser desfeita. Confirma o cancelamento?"
        confirmLabel="Cancelar venda"
      />
    </div>
  );
}
