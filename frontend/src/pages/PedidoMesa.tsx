import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Minus, Trash2, ShoppingCart, Receipt } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { mesasService, pedidosService, produtosService, clientesService } from "@/services";
import { Mesa, Produto, Cliente, FormaPagamento } from "@/types";
import { useCaixa } from "@/stores/caixa";

export default function PedidoMesaPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { caixa } = useCaixa();

  const [mesa, setMesa] = useState<Mesa | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento | "">("");
  const [clienteId, setClienteId] = useState<string>("");
  const [desconto, setDesconto] = useState<string>("");

  const loadData = async () => {
    try {
      const [mesaData, produtosData, clientesData] = await Promise.all([
        mesasService.get(Number(id)),
        produtosService.list(),
        clientesService.list()
      ]);
      setMesa(mesaData);
      setProdutos(produtosData.filter(p => p.ativo));
      setClientes(clientesData.filter(c => c.ativo));
    } catch (err: any) {
      toast.error(err.message || "Erro ao carregar dados da mesa");
      navigate("/mesas");
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAddItem = async (produto: Produto, quantidade: number = 1) => {
    if (quantidade <= 0) return;
    try {
      await pedidosService.adicionarItem(Number(id), produto.id, quantidade);
      toast.success(`${produto.nome} adicionado!`);
      loadData(); // recarrega a mesa para atualizar o pedido
    } catch (err: any) {
      toast.error(err.message || "Erro ao adicionar item");
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!window.confirm("Deseja remover este item do pedido?")) return;
    try {
      await pedidosService.removerItem(itemId);
      toast.success("Item removido");
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Erro ao remover item");
    }
  };

  const handleFecharMesa = async () => {
    if (!caixa || caixa.status !== "ABERTO") {
      toast.error("O caixa não está aberto. Abra o caixa para finalizar a venda.");
      return;
    }
    if (!formaPagamento) {
      toast.error("Selecione uma forma de pagamento");
      return;
    }

    try {
      await pedidosService.fecharMesa(
        Number(id), 
        formaPagamento as FormaPagamento,
        desconto ? Number(desconto) : undefined,
        clienteId ? Number(clienteId) : undefined
      );
      toast.success("Conta fechada com sucesso!");
      setIsCheckoutOpen(false);
      navigate("/mesas");
    } catch (err: any) {
      toast.error(err.message || "Erro ao fechar mesa");
    }
  };

  if (!mesa) return <div className="p-6">Carregando...</div>;

  const pedido = mesa.pedidos?.[0]; // O pedido atual (ABERTO)
  const itens = pedido?.itens || [];
  
  const filteredProdutos = produtos.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.codigoBarras?.includes(searchTerm)
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col lg:flex-row">
      {/* Lado Esquerdo - Catálogo de Produtos */}
      <div className="flex flex-1 flex-col border-r border-slate-200 bg-slate-50 p-6">
        <div className="mb-6 flex items-center gap-4">
          <Button variant="secondary" size="sm" onClick={() => navigate("/mesas")}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Lançamento - Mesa {mesa.numero}
            </h1>
            <p className="text-sm text-slate-500">
              {mesa.status === "LIVRE" ? "Mesa Livre - Clique em um produto para abrir." : "Mesa Ocupada"}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <Input
            placeholder="Buscar por nome ou código de barras..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filteredProdutos.map((produto) => (
              <div
                key={produto.id}
                onClick={() => handleAddItem(produto, 1)}
                className="flex cursor-pointer flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-all hover:border-brand-500 hover:shadow-md"
              >
                {produto.imagemUrl ? (
                  <div className="aspect-video w-full bg-slate-100">
                    <img src={produto.imagemUrl} alt={produto.nome} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center bg-slate-100 text-slate-400">
                    <span>Sem Imagem</span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-3">
                  <span className="font-semibold text-slate-900 line-clamp-2">{produto.nome}</span>
                  <div className="mt-auto flex items-end justify-between pt-2">
                    <span className="font-bold text-brand-600">
                      {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(produto.precoVenda)}
                    </span>
                    <span className="text-xs text-slate-500">{produto.tipoVenda}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lado Direito - Comanda da Mesa */}
      <div className="flex w-full flex-col bg-white lg:w-96">
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Receipt size={20} className="text-brand-600" />
            Comanda da Mesa {mesa.numero}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {itens.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-slate-400">
              <ShoppingCart size={48} className="mb-4 opacity-20" />
              <p>Nenhum item na comanda ainda.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {itens.map((item) => (
                <div key={item.id} className="flex gap-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900">{item.produto?.nome}</h4>
                    <div className="mt-1 flex items-center text-sm text-slate-500">
                      <span>{item.quantidade} x {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(item.precoUnitario)}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <span className="font-bold text-slate-900">
                      {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(item.totalItem)}
                    </span>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-slate-400 hover:text-red-600"
                      title="Remover"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Resumo e Ações */}
        <div className="border-t border-slate-200 bg-slate-50 p-6">
          <div className="mb-4 flex items-center justify-between text-xl font-bold text-slate-900">
            <span>Total da Conta</span>
            <span>
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(pedido?.subtotal || 0)}
            </span>
          </div>

          <Button 
            className="w-full text-lg h-14" 
            disabled={!pedido || itens.length === 0}
            onClick={() => setIsCheckoutOpen(true)}
          >
            Fechar Conta
          </Button>
        </div>
      </div>

      {/* Modal de Fechar Conta */}
      <Modal
        open={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title={`Fechar Conta - Mesa ${mesa.numero}`}
      >
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-100 p-4 text-center">
            <span className="block text-sm text-slate-500">Valor Total</span>
            <span className="block text-3xl font-bold text-slate-900">
              {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(pedido?.subtotal || 0)}
            </span>
          </div>

          <Select
            label="Forma de Pagamento"
            value={formaPagamento}
            onChange={(e) => setFormaPagamento(e.target.value as FormaPagamento)}
            required
          >
            <option value="">Selecione...</option>
            <option value="DINHEIRO">Dinheiro</option>
            <option value="PIX">PIX</option>
            <option value="CARTAO_CREDITO">Cartão de Crédito</option>
            <option value="CARTAO_DEBITO">Cartão de Débito</option>
          </Select>

          <Select
            label="Cliente (Opcional)"
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
          >
            <option value="">Nenhum</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id.toString()}>{c.nome}</option>
            ))}
          </Select>

          <Input
            label="Desconto em R$ (Opcional)"
            type="number"
            step="0.01"
            value={desconto}
            onChange={(e) => setDesconto(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setIsCheckoutOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleFecharMesa} className="bg-emerald-600 hover:bg-emerald-700">
              Confirmar Pagamento
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
