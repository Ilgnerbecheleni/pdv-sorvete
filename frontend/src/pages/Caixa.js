import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { caixaService } from "@/services";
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
    const [resumo, setResumo] = useState(null);
    const [valorInicial, setValorInicial] = useState("0");
    const [valorFinal, setValorFinal] = useState("0");
    const [submitting, setSubmitting] = useState(false);
    const load = async () => {
        setLoading(true);
        await refresh();
        try {
            const r = await caixaService.resumo();
            setResumo(r);
        }
        catch {
            setResumo(null);
        }
        setLoading(false);
    };
    useEffect(() => { load(); }, []);
    const abrir = async () => {
        setSubmitting(true);
        try {
            await caixaService.abrir(Number(valorInicial.replace(",", ".")) || 0);
            toast.success("Caixa aberto");
            await load();
        }
        catch (e) {
            toast.error(e.message);
        }
        finally {
            setSubmitting(false);
        }
    };
    const fechar = async () => {
        setSubmitting(true);
        try {
            await caixaService.fechar(Number(valorFinal.replace(",", ".")) || 0);
            toast.success("Caixa fechado");
            await load();
        }
        catch (e) {
            toast.error(e.message);
        }
        finally {
            setSubmitting(false);
        }
    };
    if (loading)
        return _jsx(Loading, {});
    const aberto = caixa?.status === "ABERTO";
    return (_jsxs("div", { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Caixa" }), _jsx(Badge, { tone: aberto ? "success" : "danger", children: aberto ? "ABERTO" : "FECHADO" })] }), !aberto ? (_jsxs(Card, { className: "max-w-md p-5", children: [_jsx("h2", { className: "mb-3 font-semibold", children: "Abrir caixa" }), _jsx(Input, { label: "Valor inicial", type: "number", step: "0.01", value: valorInicial, onChange: (e) => setValorInicial(e.target.value) }), _jsx(Button, { className: "mt-4", onClick: abrir, loading: submitting, variant: "success", children: "Abrir caixa" })] })) : (_jsxs(_Fragment, { children: [_jsxs(Card, { className: "grid grid-cols-2 gap-4 p-5 sm:grid-cols-4", children: [_jsx(Info, { label: "Status", value: caixa.status }), _jsx(Info, { label: "Valor inicial", value: formatMoney(caixa.valorInicial) }), _jsx(Info, { label: "Aberto em", value: formatDateTime(caixa.abertoEm) }), _jsx(Info, { label: "Operador", value: caixa.usuario?.nome || "-" })] }), _jsxs(Card, { className: "p-5", children: [_jsx("h2", { className: "mb-3 font-semibold", children: "Resumo" }), resumo ? (_jsxs("div", { className: "grid gap-4 sm:grid-cols-3", children: [_jsx(Info, { label: "Total vendido", value: formatMoney(resumo.totalVendido) }), _jsx(Info, { label: "Vendas", value: String(resumo.quantidadeVendas) }), _jsx(Info, { label: "Valor calculado em caixa", value: formatMoney(resumo.valorCalculado) }), _jsxs("div", { className: "sm:col-span-3", children: [_jsx("h3", { className: "mb-2 text-xs font-semibold uppercase text-slate-500", children: "Por forma de pagamento" }), _jsx("ul", { className: "grid gap-1 text-sm sm:grid-cols-2", children: resumo.porFormaPagamento?.map((p) => (_jsxs("li", { className: "flex justify-between rounded bg-slate-50 px-3 py-1.5", children: [_jsx("span", { children: formaPagamentoLabel[p.formaPagamento] }), _jsx("strong", { children: formatMoney(p.total) })] }, p.formaPagamento))) })] })] })) : _jsx("p", { className: "text-sm text-slate-500", children: "Sem dados." })] }), _jsxs(Card, { className: "max-w-md p-5", children: [_jsx("h2", { className: "mb-3 font-semibold", children: "Fechar caixa" }), _jsx(Input, { label: "Valor final informado", type: "number", step: "0.01", value: valorFinal, onChange: (e) => setValorFinal(e.target.value) }), _jsx(Button, { className: "mt-4", variant: "danger", onClick: fechar, loading: submitting, children: "Fechar caixa" })] })] }))] }));
}
const Info = ({ label, value }) => (_jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: label }), _jsx("p", { className: "text-sm font-medium", children: value })] }));
