import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Feedback";
import { configuracoesService } from "@/services";
import type { Configuracoes } from "@/types";

export default function ConfiguracoesPage() {
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset } = useForm<Configuracoes>();

  useEffect(() => {
    configuracoesService.get().then((c) => { reset(c); }).catch(() => {}).finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (values: Configuracoes) => {
    try { await configuracoesService.update(values); toast.success("Configurações salvas"); }
    catch (e: any) { toast.error(e.message); }
  };

  if (loading) return <Loading />;

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Configurações</h1>
      <Card className="p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label="Nome do estabelecimento" className="sm:col-span-2" {...register("nomeEstabelecimento")} />
          <Input label="CNPJ" {...register("cnpj")} />
          <Input label="Telefone" {...register("telefone")} />
          <Input label="Endereço" className="sm:col-span-2" {...register("endereco")} />
          <Input label="Mensagem do cupom" className="sm:col-span-2" {...register("mensagemCupom")} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("usaControleEstoque")} /> Usa controle de estoque</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("permiteVendaSemEstoque")} /> Permite venda sem estoque</label>
          <div className="col-span-full mt-2 flex justify-end">
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
