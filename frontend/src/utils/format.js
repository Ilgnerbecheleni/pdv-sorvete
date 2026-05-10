export const formatMoney = (v) => {
    const n = Number(v ?? 0);
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};
export const formatQuantity = (qty, tipo) => {
    if (tipo === "UNIDADE")
        return `${qty} un`;
    if (tipo === "KG")
        return `${qty.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} kg`;
    return `${qty.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} L`;
};
export const formatDateTime = (iso) => {
    try {
        return new Date(iso).toLocaleString("pt-BR");
    }
    catch {
        return iso;
    }
};
export const formaPagamentoLabel = {
    DINHEIRO: "Dinheiro",
    PIX: "Pix",
    CARTAO_CREDITO: "Cartão de crédito",
    CARTAO_DEBITO: "Cartão de débito",
    FIADO: "Fiado",
    OUTRO: "Outro",
};
export const formasPagamento = [
    "DINHEIRO",
    "PIX",
    "CARTAO_CREDITO",
    "CARTAO_DEBITO",
    "FIADO",
    "OUTRO",
];
export const tipoVendaLabel = {
    UNIDADE: "Unidade",
    KG: "Kg",
    LITRO: "Litro",
};
