import { FormaPagamento, TipoVenda } from "@/types";

export const formatMoney = (v: number | string | null | undefined) => {
  const n = Number(v ?? 0);
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};

export const formatQuantity = (qty: number, tipo: TipoVenda) => {
  if (tipo === "UNIDADE") return `${qty} un`;
  if (tipo === "KG") return `${qty.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} kg`;
  return `${qty.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} L`;
};

export const formatDateTime = (iso: string) => {
  try {
    return new Date(iso).toLocaleString("pt-BR");
  } catch {
    return iso;
  }
};

export const formaPagamentoLabel: Record<FormaPagamento, string> = {
  DINHEIRO: "Dinheiro",
  PIX: "Pix",
  CARTAO_CREDITO: "Cartão de crédito",
  CARTAO_DEBITO: "Cartão de débito",
  FIADO: "Fiado",
  OUTRO: "Outro",
};

export const formasPagamento: FormaPagamento[] = [
  "DINHEIRO",
  "PIX",
  "CARTAO_CREDITO",
  "CARTAO_DEBITO",
  "FIADO",
  "OUTRO",
];

export const tipoVendaLabel: Record<TipoVenda, string> = {
  UNIDADE: "Unidade",
  KG: "Kg",
  LITRO: "Litro",
};
