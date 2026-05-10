import { useEffect, useState } from "react";
import { dashboardService } from "@/services";
import type { DashboardDia } from "@/types";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { formatMoney, formaPagamentoLabel } from "@/utils/format";
import { TrendingUp, ShoppingBag, DollarSign, AlertTriangle } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardDia | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.dia().then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (!data) return <p className="text-sm text-slate-500">Sem dados.</p>;

  const cards = [
    { label: "Total vendido hoje", value: formatMoney(data.totalVendido), icon: DollarSign, tone: "text-emerald-600" },
    { label: "Vendas hoje", value: data.quantidadeVendas, icon: ShoppingBag, tone: "text-brand-600" },
    { label: "Ticket médio", value: formatMoney(data.ticketMedio), icon: TrendingUp, tone: "text-purple-600" },
    { label: "Estoque baixo", value: data.produtosEstoqueBaixo?.length || 0, icon: AlertTriangle, tone: "text-amber-600" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Badge tone={data.caixaAberto ? "success" : "danger"}>{data.caixaAberto ? "Caixa aberto" : "Caixa fechado"}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</span>
              <c.icon className={c.tone} size={20} />
            </div>
            <p className="mt-2 text-2xl font-bold">{c.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold">Por forma de pagamento</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between"><span>Dinheiro</span><strong>{formatMoney(data.totalDinheiro)}</strong></li>
            <li className="flex justify-between"><span>Pix</span><strong>{formatMoney(data.totalPix)}</strong></li>
            <li className="flex justify-between"><span>Cartão</span><strong>{formatMoney(data.totalCartao)}</strong></li>
            {data.porFormaPagamento?.map((p) => (
              <li key={p.formaPagamento} className="flex justify-between text-slate-500">
                <span>{formaPagamentoLabel[p.formaPagamento]}</span><span>{formatMoney(p.total)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold">Produtos mais vendidos</h3>
          {data.maisVendidos?.length ? (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500">
                <tr><th className="py-1">Produto</th><th>Qtd</th><th className="text-right">Total</th></tr>
              </thead>
              <tbody>
                {data.maisVendidos.slice(0, 8).map((p, i) => (
                  <tr key={i} className="border-t">
                    <td className="py-2">{p.produto?.nome}</td>
                    <td>{p.quantidade}</td>
                    <td className="text-right">{formatMoney(p.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-sm text-slate-500">Sem dados.</p>}
        </Card>
      </div>

      {data.produtosEstoqueBaixo?.length > 0 && (
        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold text-amber-700">Alertas de estoque baixo</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.produtosEstoqueBaixo.map((p) => (
              <li key={p.id} className="flex items-center justify-between rounded-md bg-amber-50 px-3 py-2 text-sm">
                <span>{p.nome}</span>
                <Badge tone="warning">{p.estoqueAtual} / min {p.estoqueMinimo}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
