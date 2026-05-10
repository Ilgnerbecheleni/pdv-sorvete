import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Search, Trash2, Plus, Minus, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { produtosService, vendasService } from "@/services";
import type { Produto, FormaPagamento } from "@/types";
import { useCart } from "@/stores/cart";
import { useCaixa } from "@/stores/caixa";
import { formatMoney, formatQuantity, formaPagamentoLabel, formasPagamento, tipoVendaLabel } from "@/utils/format";

export default function PdvPage() {
  const [search, setSearch] = useState("");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(false);
  const [pesoProduto, setPesoProduto] = useState<Produto | null>(null);
  const [pesoValue, setPesoValue] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [success, setSuccess] = useState<{ id: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cart = useCart();
  const { caixa, refresh: refreshCaixa } = useCaixa();
  const navigate = useNavigate();

  useEffect(() => { refreshCaixa(); }, [refreshCaixa]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      produtosService.list(search).then(setProdutos).catch(() => setProdutos([])).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  const subtotal = cart.subtotal();
  const total = cart.total();

  const handleAdd = (p: Produto) => {
    if (p.tipoVenda === "KG" || p.tipoVenda === "LITRO") {
      setPesoProduto(p);
      setPesoValue("");
      return;
    }
    cart.add(p, 1);
  };

  const confirmarPeso = () => {
    if (!pesoProduto) return;
    const v = Number(pesoValue.replace(",", "."));
    if (!v || v <= 0) { toast.error("Informe uma quantidade válida"); return; }
    cart.add(pesoProduto, v);
    setPesoProduto(null);
  };

  const finalizar = async () => {
    if (caixa?.status !== "ABERTO") { toast.error("Caixa fechado. Abra o caixa antes de vender."); return; }
    if (!cart.items.length) { toast.error("Carrinho vazio"); return; }
    setSubmitting(true);
    try {
      const venda = await vendasService.finalizar({
        clienteId: cart.clienteId,
        desconto: cart.desconto,
        formaPagamento: cart.formaPagamento,
        itens: cart.items.map((i) => ({ produtoId: i.produto.id, quantidade: i.quantidade })),
      });
      setSuccess({ id: venda.id });
      cart.clear();
      refreshCaixa();
    } catch (e: any) {
      toast.error(e.message || "Erro ao finalizar venda");
    } finally {
      setSubmitting(false);
    }
  };

  const caixaFechado = caixa?.status !== "ABERTO";

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[1fr_420px]">
      {/* Produtos */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">PDV</h1>
          <Badge tone={caixaFechado ? "danger" : "success"}>
            {caixaFechado ? "Caixa fechado" : "Caixa aberto"}
          </Badge>
          {caixaFechado && <Link to="/caixa" className="text-sm text-brand-600 hover:underline">Abrir caixa</Link>}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            autoFocus
            placeholder="Buscar produto por nome ou código de barras..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 xl:grid-cols-4">
          {loading && <p className="col-span-full text-sm text-slate-500">Buscando...</p>}
          {!loading && produtos.length === 0 && <p className="col-span-full text-sm text-slate-500">Nenhum produto.</p>}
          {produtos.map((p) => {
            const semEstoque = p.controlaEstoque && p.estoqueAtual <= 0;
            return (
              <button
                key={p.id}
                onClick={() => handleAdd(p)}
                disabled={semEstoque || caixaFechado}
                className="flex flex-col rounded-lg border border-slate-200 bg-white p-3 text-left transition hover:border-brand-500 hover:shadow disabled:opacity-50"
              >
                <span className="line-clamp-2 text-sm font-medium">{p.nome}</span>
                <span className="mt-1 text-xs text-slate-500">{tipoVendaLabel[p.tipoVenda]}</span>
                <span className="mt-2 text-base font-bold text-brand-700">{formatMoney(p.precoVenda)}</span>
                {p.controlaEstoque && (
                  <span className="text-xs text-slate-400">Estoque: {p.estoqueAtual}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Carrinho */}
      <div className="flex flex-col rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-semibold">Carrinho ({cart.items.length})</h2>
          {cart.items.length > 0 && (
            <button onClick={() => setConfirmClear(true)} className="text-xs text-red-600 hover:underline">
              Limpar
            </button>
          )}
        </div>

        <div className="flex-1 divide-y overflow-y-auto">
          {cart.items.length === 0 && <p className="p-4 text-sm text-slate-500">Adicione produtos para iniciar a venda.</p>}
          {cart.items.map((i) => (
            <div key={i.produto.id} className="flex items-start gap-2 p-3">
              <div className="flex-1">
                <p className="text-sm font-medium">{i.produto.nome}</p>
                <p className="text-xs text-slate-500">{formatQuantity(i.quantidade, i.produto.tipoVenda)} × {formatMoney(i.produto.precoVenda)}</p>
                <p className="text-sm font-semibold text-brand-700">{formatMoney(i.quantidade * Number(i.produto.precoVenda))}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => cart.setQuantidade(i.produto.id, i.produto.tipoVenda === "UNIDADE" ? i.quantidade - 1 : Math.max(0, i.quantidade - 0.1))}
                  className="rounded bg-slate-100 p-1 hover:bg-slate-200"
                ><Minus size={14} /></button>
                <button
                  onClick={() => cart.setQuantidade(i.produto.id, i.produto.tipoVenda === "UNIDADE" ? i.quantidade + 1 : i.quantidade + 0.1)}
                  className="rounded bg-slate-100 p-1 hover:bg-slate-200"
                ><Plus size={14} /></button>
                <button onClick={() => cart.remove(i.produto.id)} className="rounded bg-red-50 p-1 text-red-600 hover:bg-red-100">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t p-4">
          <div className="mb-3 grid grid-cols-2 gap-2">
            <Input
              label="Desconto"
              type="number"
              step="0.01"
              min={0}
              value={cart.desconto}
              onChange={(e) => cart.setDesconto(Number(e.target.value))}
            />
            <Select
              label="Pagamento"
              value={cart.formaPagamento}
              onChange={(e) => cart.setFormaPagamento(e.target.value as FormaPagamento)}
            >
              {formasPagamento.map((f) => <option key={f} value={f}>{formaPagamentoLabel[f]}</option>)}
            </Select>
          </div>

          <div className="mb-3 space-y-1 text-sm">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
            <div className="flex justify-between text-slate-600"><span>Desconto</span><span>- {formatMoney(cart.desconto)}</span></div>
            <div className="mt-2 flex justify-between border-t pt-2 text-lg font-bold">
              <span>Total</span><span className="text-brand-700">{formatMoney(total)}</span>
            </div>
          </div>

          <Button
            size="xl"
            variant="success"
            className="w-full"
            disabled={!cart.items.length || caixaFechado}
            loading={submitting}
            onClick={finalizar}
          >
            Finalizar venda
          </Button>
        </div>
      </div>

      <Modal open={!!pesoProduto} onClose={() => setPesoProduto(null)} title={`Quantidade — ${pesoProduto?.nome}`} size="sm">
        <p className="mb-3 text-sm text-slate-600">
          Tipo: <strong>{pesoProduto && tipoVendaLabel[pesoProduto.tipoVenda]}</strong> · Preço: {pesoProduto && formatMoney(pesoProduto.precoVenda)}
        </p>
        <Input
          autoFocus
          label={pesoProduto?.tipoVenda === "KG" ? "Peso (kg)" : "Volume (L)"}
          type="number"
          step="0.001"
          min={0}
          value={pesoValue}
          onChange={(e) => setPesoValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirmarPeso()}
        />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPesoProduto(null)}>Cancelar</Button>
          <Button onClick={confirmarPeso}>Adicionar</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => cart.clear()}
        title="Limpar carrinho"
        message="Tem certeza que deseja remover todos os itens?"
      />

      <Modal open={!!success} onClose={() => { setSuccess(null); }} title="Venda finalizada!" size="sm">
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <X size={0} />✓
          </div>
          <p className="text-sm text-slate-600">Venda registrada com sucesso.</p>
          <div className="mt-2 flex gap-2">
            <Button variant="secondary" onClick={() => { setSuccess(null); navigate(`/vendas/${success?.id}`); }}>Ver detalhes</Button>
            <Button onClick={() => setSuccess(null)}>Nova venda</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
