import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Users, Trash2, Edit } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { mesasService } from "@/services";
import { Mesa } from "@/types";
import { useForm } from "react-hook-form";
import clsx from "clsx";

type MesaForm = {
  numero: string;
  capacidade: number | "";
};

export default function MesasPage() {
  const navigate = useNavigate();
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mesaEditando, setMesaEditando] = useState<Mesa | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<MesaForm>();

  const loadMesas = async () => {
    try {
      setLoading(true);
      const data = await mesasService.list();
      setMesas(data);
    } catch (err: any) {
      toast.error(err.message || "Erro ao carregar mesas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMesas();
  }, []);

  const handleOpenModal = (mesa?: Mesa) => {
    if (mesa) {
      setMesaEditando(mesa);
      setValue("numero", mesa.numero);
      setValue("capacidade", mesa.capacidade || "");
    } else {
      setMesaEditando(null);
      reset({ numero: "", capacidade: "" });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setMesaEditando(null);
    reset();
  };

  const onSubmit = async (data: MesaForm) => {
    try {
      const payload = {
        numero: data.numero,
        capacidade: data.capacidade ? Number(data.capacidade) : undefined,
      };

      if (mesaEditando) {
        await mesasService.update(mesaEditando.id, payload);
        toast.success("Mesa atualizada!");
      } else {
        await mesasService.create(payload);
        toast.success("Mesa criada!");
      }
      handleCloseModal();
      loadMesas();
    } catch (err: any) {
      toast.error(err.message || "Erro ao salvar mesa");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Tem certeza que deseja remover esta mesa?")) return;
    try {
      await mesasService.remove(id);
      toast.success("Mesa removida com sucesso!");
      loadMesas();
    } catch (err: any) {
      toast.error(err.message || "Erro ao remover mesa");
    }
  };

  if (loading) {
    return <div className="p-6">Carregando mesas...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mesas e Comandas</h1>
          <p className="text-sm text-slate-500">Gerencie o atendimento de salão e mesas abertas</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="gap-2">
          <Plus size={16} /> Nova Mesa
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {mesas.map((mesa) => {
          const isLivre = mesa.status === "LIVRE";
          const subtotal = mesa.pedidos?.[0]?.subtotal || 0;

          return (
            <div
              key={mesa.id}
              onClick={() => navigate(`/mesas/${mesa.id}`)}
              className={clsx(
                "relative flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 p-4 transition-all hover:-translate-y-1 hover:shadow-md",
                isLivre 
                  ? "border-emerald-200 bg-emerald-50 hover:border-emerald-300" 
                  : "border-rose-200 bg-rose-50 hover:border-rose-300"
              )}
            >
              <div className="absolute right-2 top-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenModal(mesa);
                  }}
                  className="p-1 text-slate-400 hover:text-brand-600"
                  title="Editar"
                >
                  <Edit size={14} />
                </button>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <span className={clsx(
                  "text-3xl font-black",
                  isLivre ? "text-emerald-700" : "text-rose-700"
                )}>
                  {mesa.numero}
                </span>
                
                <span className={clsx(
                  "mt-1 text-xs font-semibold uppercase tracking-wider",
                  isLivre ? "text-emerald-600" : "text-rose-600"
                )}>
                  {isLivre ? "Livre" : "Ocupada"}
                </span>

                {!isLivre && subtotal > 0 && (
                  <span className="mt-2 text-sm font-bold text-slate-800">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(subtotal)}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/40 pt-2 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1">
                  <Users size={12} />
                  <span>{mesa.capacidade || "-"} lugares</span>
                </div>
                
                {isLivre && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(mesa.id);
                    }}
                    className="p-1 hover:text-red-600"
                    title="Excluir mesa"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {mesas.length === 0 && (
          <div className="col-span-full rounded-lg border-2 border-dashed border-slate-200 p-8 text-center text-slate-500">
            Nenhuma mesa cadastrada ainda. Clique em "Nova Mesa" para começar.
          </div>
        )}
      </div>

      <Modal
        open={isModalOpen}
        onClose={handleCloseModal}
        title={mesaEditando ? "Editar Mesa" : "Nova Mesa"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Número/Nome da Mesa"
            placeholder="Ex: 01, Balcão, VIP..."
            required
            {...register("numero", { required: true })}
          />
          <Input
            type="number"
            label="Capacidade (lugares)"
            placeholder="Ex: 4"
            {...register("capacidade")}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
