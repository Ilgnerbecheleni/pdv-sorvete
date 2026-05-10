import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(4, "Senha mínima de 4 caracteres"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const produtoSchema = z.object({
  nome: z.string().min(1, "Obrigatório"),
  descricao: z.string().optional().nullable(),
  codigoBarras: z.string().optional().nullable(),
  categoriaId: z.coerce.number().optional().nullable(),
  tipoVenda: z.enum(["UNIDADE", "KG", "LITRO"]),
  precoVenda: z.coerce.number().min(0),
  precoCusto: z.coerce.number().min(0).optional().nullable(),
  estoqueAtual: z.coerce.number().min(0).default(0),
  estoqueMinimo: z.coerce.number().min(0).default(0),
  controlaEstoque: z.boolean().default(true),
  ativo: z.boolean().default(true),
  imagemUrl: z.string().optional().nullable(),
});
export type ProdutoInput = z.infer<typeof produtoSchema>;

export const categoriaSchema = z.object({
  nome: z.string().min(1, "Obrigatório"),
  descricao: z.string().optional().nullable(),
  ativo: z.boolean().default(true),
});
export type CategoriaInput = z.infer<typeof categoriaSchema>;

export const clienteSchema = z.object({
  nome: z.string().min(1, "Obrigatório"),
  telefone: z.string().optional().nullable(),
  email: z.string().email("E-mail inválido").or(z.literal("")).optional().nullable(),
  documento: z.string().optional().nullable(),
  endereco: z.string().optional().nullable(),
  ativo: z.boolean().default(true),
});
export type ClienteInput = z.infer<typeof clienteSchema>;
