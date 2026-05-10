import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Feedback";
import { configuracoesService } from "@/services";
export default function ConfiguracoesPage() {
    const [loading, setLoading] = useState(true);
    const { register, handleSubmit, reset } = useForm();
    useEffect(() => {
        configuracoesService.get().then((c) => { reset(c); }).catch(() => { }).finally(() => setLoading(false));
    }, [reset]);
    const onSubmit = async (values) => {
        try {
            await configuracoesService.update(values);
            toast.success("Configurações salvas");
        }
        catch (e) {
            toast.error(e.message);
        }
    };
    if (loading)
        return _jsx(Loading, {});
    return (_jsxs("div", { className: "flex flex-col gap-5", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Configura\u00E7\u00F5es" }), _jsx(Card, { className: "p-5", children: _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [_jsx(Input, { label: "Nome do estabelecimento", className: "sm:col-span-2", ...register("nomeEstabelecimento") }), _jsx(Input, { label: "CNPJ", ...register("cnpj") }), _jsx(Input, { label: "Telefone", ...register("telefone") }), _jsx(Input, { label: "Endere\u00E7o", className: "sm:col-span-2", ...register("endereco") }), _jsx(Input, { label: "Mensagem do cupom", className: "sm:col-span-2", ...register("mensagemCupom") }), _jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", ...register("usaControleEstoque") }), " Usa controle de estoque"] }), _jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", ...register("permiteVendaSemEstoque") }), " Permite venda sem estoque"] }), _jsx("div", { className: "col-span-full mt-2 flex justify-end", children: _jsx(Button, { type: "submit", children: "Salvar" }) })] }) })] }));
}
