import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { caixaService } from "@/services";
import type { Caixa, FormaPagamento } from "@/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Loading } from "@/components/ui/Feedback";
import { useCaixa } from "@/stores/caixa";
import { formatMoney, formatDateTime, formaPagamentoLabel } from "@/utils/format";

export default function CaixaPage() {
  const { caixa, refresh } = useCaixa();
  const [loading, setLoading] = useState(true);
  const [resumo, setResumo] = useState<{ totalVendido: number; quantidadeVendas: number; valorCalculado: number; porFormaPagamento: Array<{ formaPagamento: FormaPagamento; total: number }> } | null>(null);

  const [valorInicial, setValorInicial] = useState("0");
  const [valorFinal, setValorFinal] = useState("0");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    await refresh();
    try {
      const r = await caixaService.resumo();
      setResumo(r);
    } catch { setResumo(null); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const abrir = async () => {
    setSubmitting(true);
    try {
      await caixaService.abrir(Number(valorInicial.replace(",", ".")) || 0);
      toast.success("Caixa aberto");
      await load();
    } catch (e: any) { toast.error(e.message); }
    finally { setSubmitting(false); }
  };

  const fechar = async () => {
    setSubmitting(true);
    try {
      await caixaService.fechar(Number(valorFinal.replace(",", ".")) || 0);
      toast.success("Caixa fechado");
      await load();
    } catch (e: any) { toast.error(e.message); }
    finally { setSubmitting(false); }
  };

  if (loading) return <Loading />;

  const aberto = caixa?.status === "ABERTO";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Caixa</h1>
        <Badge tone={aberto ? "success" : "danger"}>{aberto ? "ABERTO" : "FECHADO"}</Badge>
      </div>

      {!aberto ? (
        <Card className="max-w-md p-5">
          <h2 className="mb-3 font-semibold">Abrir caixa</h2>
          <Input label="Valor inicial" type="number" step="0.01" value={valorInicial} onChange={(e) => setValorInicial(e.target.value)} />
          <Button className="mt-4" onClick={abrir} loading={submitting} variant="success">Abrir caixa</Button>
        </Card>
      ) : (
        <>
          <Card className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
            <Info label="Status" value={caixa.status} />
            <Info label="Valor inicial" value={formatMoney(caixa.valorInicial)} />
            <Info label="Aberto em" value={formatDateTime(caixa.abertoEm)} />
            <Info label="Operador" value={caixa.usuario?.nome || "-"} />
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold">Resumo</h2>
            {resumo ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <Info label="Total vendido" value={formatMoney(resumo.totalVendido)} />
                <Info label="Vendas" value={String(resumo.quantidadeVendas)} />
                <Info label="Valor calculado em caixa" value={formatMoney(resumo.valorCalculado)} />
                <div className="sm:col-span-3">
                  <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">Por forma de pagamento</h3>
                  <ul className="grid gap-1 text-sm sm:grid-cols-2">
                    {resumo.porFormaPagamento?.map((p) => (
                      <li key={p.formaPagamento} className="flex justify-between rounded bg-slate-50 px-3 py-1.5">
                        <span>{formaPagamentoLabel[p.formaPagamento]}</span>
                        <strong>{formatMoney(p.total)}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : <p className="text-sm text-slate-500">Sem dados.</p>}
          </Card>

          <Card className="max-w-md p-5">
            <h2 className="mb-3 font-semibold">Fechar caixa</h2>
            <Input label="Valor final informado" type="number" step="0.01" value={valorFinal} onChange={(e) => setValorFinal(e.target.value)} />
            <Button className="mt-4" variant="danger" onClick={fechar} loading={submitting}>Fechar caixa</Button>
          </Card>
        </>
      )}
    </div>
  );
}

const Info = ({ label, value }: { label: string; value: string }) => (
  <div><p className="text-xs uppercase text-slate-500">{label}</p><p className="text-sm font-medium">{value}</p></div>
);
