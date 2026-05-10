import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { vendasService } from "@/services";
import type { Venda } from "@/types";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { formatMoney, formatDateTime, formaPagamentoLabel, formatQuantity } from "@/utils/format";

export default function VendaDetalhePage() {
  const { id } = useParams();
  const [v, setV] = useState<Venda | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    vendasService.get(Number(id)).then(setV).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (!v) return <p>Venda não encontrada.</p>;

  return (
    <div className="flex flex-col gap-4">
      <Link to="/vendas" className="text-sm text-brand-600 hover:underline">← Voltar</Link>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Venda #{v.numero || v.id}</h1>
        <Badge tone={v.status === "FINALIZADA" ? "success" : "danger"}>{v.status}</Badge>
      </div>

      <Card className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
        <Info label="Data" value={formatDateTime(v.createdAt)} />
        <Info label="Operador" value={v.operador?.nome || "-"} />
        <Info label="Cliente" value={v.cliente?.nome || "-"} />
        <Info label="Pagamento" value={formaPagamentoLabel[v.formaPagamento]} />
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Produto</th>
              <th>Qtd</th>
              <th>Unitário</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {v.itens?.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="px-4 py-2">{i.produto?.nome || `#${i.produtoId}`}</td>
                <td>{i.produto ? formatQuantity(i.quantidade, i.produto.tipoVenda) : i.quantidade}</td>
                <td>{formatMoney(i.precoUnitario)}</td>
                <td className="text-right">{formatMoney(i.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="ml-auto w-full max-w-xs p-5">
        <Row label="Subtotal" value={formatMoney(v.subtotal)} />
        <Row label="Desconto" value={`- ${formatMoney(v.desconto)}`} />
        <div className="mt-2 border-t pt-2">
          <Row label="Total" value={formatMoney(v.total)} bold />
        </div>
      </Card>
    </div>
  );
}

const Info = ({ label, value }: { label: string; value: string }) => (
  <div><p className="text-xs uppercase text-slate-500">{label}</p><p className="text-sm font-medium">{value}</p></div>
);
const Row = ({ label, value, bold }: { label: string; value: string; bold?: boolean }) => (
  <div className={`flex justify-between text-sm ${bold ? "text-base font-bold" : ""}`}><span>{label}</span><span>{value}</span></div>
);
