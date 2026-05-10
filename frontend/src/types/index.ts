export type TipoVenda = "UNIDADE" | "KG" | "LITRO";
export type FormaPagamento =
  | "DINHEIRO"
  | "PIX"
  | "CARTAO_CREDITO"
  | "CARTAO_DEBITO"
  | "FIADO"
  | "OUTRO";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export interface Categoria {
  id: number;
  nome: string;
  descricao?: string | null;
  ativo: boolean;
}

export interface Cliente {
  id: number;
  nome: string;
  telefone?: string | null;
  email?: string | null;
  documento?: string | null;
  endereco?: string | null;
  ativo: boolean;
}

export interface Produto {
  id: number;
  nome: string;
  descricao?: string | null;
  codigoBarras?: string | null;
  categoriaId?: number | null;
  categoria?: Categoria | null;
  tipoVenda: TipoVenda;
  precoVenda: number;
  precoCusto?: number | null;
  estoqueAtual: number;
  estoqueMinimo: number;
  controlaEstoque: boolean;
  ativo: boolean;
  imagemUrl?: string | null;
}

export interface CartItem {
  produto: Produto;
  quantidade: number;
}

export interface VendaItem {
  id: number;
  produtoId: number;
  produto?: Produto;
  quantidade: number;
  precoUnitario: number;
  total: number;
}

export interface Venda {
  id: number;
  numero?: string;
  createdAt: string;
  operador?: Usuario | null;
  cliente?: Cliente | null;
  formaPagamento: FormaPagamento;
  subtotal: number;
  desconto: number;
  total: number;
  status: "FINALIZADA" | "CANCELADA";
  itens?: VendaItem[];
}

export interface Caixa {
  id: number;
  status: "ABERTO" | "FECHADO";
  valorInicial: number;
  valorFinalInformado?: number | null;
  abertoEm: string;
  fechadoEm?: string | null;
  usuario?: Usuario | null;
}

export interface DashboardDia {
  totalVendido: number;
  quantidadeVendas: number;
  ticketMedio: number;
  caixaAberto: boolean;
  totalDinheiro: number;
  totalPix: number;
  totalCartao: number;
  produtosEstoqueBaixo: Produto[];
  maisVendidos: Array<{ produto: Produto; quantidade: number; total: number }>;
  porFormaPagamento: Array<{ formaPagamento: FormaPagamento; total: number }>;
}

export interface Configuracoes {
  nomeEstabelecimento: string;
  cnpj?: string;
  telefone?: string;
  endereco?: string;
  mensagemCupom?: string;
  usaControleEstoque: boolean;
  permiteVendaSemEstoque: boolean;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
}

export interface Mesa {
  id: number;
  numero: string;
  capacidade?: number | null;
  status: "LIVRE" | "OCUPADA";
  ativo: boolean;
  pedidos?: Pedido[];
}

export interface Pedido {
  id: number;
  mesaId: number;
  mesa?: Mesa;
  status: "ABERTO" | "FECHADO" | "CANCELADO";
  subtotal: number;
  itens?: ItemPedido[];
}

export interface ItemPedido {
  id: number;
  pedidoId: number;
  produtoId: number;
  produto?: Produto;
  quantidade: number;
  observacao?: string | null;
  precoUnitario: number;
  totalItem: number;
}
