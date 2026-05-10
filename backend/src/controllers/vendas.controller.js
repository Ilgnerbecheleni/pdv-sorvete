const prisma = require('../config/prisma');
const crypto = require('crypto');

const criar = async (req, res, next) => {
  try {
    const { clienteId, desconto, formaPagamento, itens } = req.body;
    const usuarioId = req.usuarioId;

    if (!formaPagamento || !itens || itens.length === 0) {
      return res.status(400).json({ ok: false, message: 'Forma de pagamento e itens são obrigatórios' });
    }

    const caixaAberto = await prisma.caixa.findFirst({
      where: { status: 'ABERTO' }
    });

    if (!caixaAberto) {
      return res.status(400).json({ ok: false, message: 'Não é possível realizar venda sem um caixa aberto' });
    }

    const configuracao = await prisma.configuracao.findFirst();

    const resultado = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const itensProntos = [];

      for (const item of itens) {
        const produto = await tx.produto.findUnique({ where: { id: parseInt(item.produtoId) } });

        if (!produto) throw new Error(`Produto ID ${item.produtoId} não encontrado`);
        if (!produto.ativo) throw new Error(`Produto ${produto.nome} está inativo`);

        if (configuracao && configuracao.usaControleEstoque && produto.controlaEstoque) {
          if (!configuracao.permiteVendaSemEstoque && produto.estoqueAtual < item.quantidade) {
            throw new Error(`Estoque insuficiente para o produto ${produto.nome}`);
          }
        }

        const totalItem = produto.precoVenda * parseFloat(item.quantidade);
        subtotal += totalItem;

        itensProntos.push({
          produtoId: produto.id,
          nomeProduto: produto.nome,
          quantidade: parseFloat(item.quantidade),
          precoUnitario: produto.precoVenda,
          totalItem,
          tipoVenda: produto.tipoVenda
        });

        // Baixa no estoque
        if (produto.controlaEstoque) {
          await tx.produto.update({
            where: { id: produto.id },
            data: { estoqueAtual: produto.estoqueAtual - item.quantidade }
          });

          await tx.movimentacaoEstoque.create({
            data: {
              produtoId: produto.id,
              tipo: 'SAIDA',
              quantidade: item.quantidade,
              motivo: 'Venda',
              usuarioId
            }
          });
        }
      }

      const totalFinal = subtotal - (desconto ? parseFloat(desconto) : 0);

      const venda = await tx.venda.create({
        data: {
          numeroVenda: Date.now().toString() + crypto.randomBytes(2).toString('hex'),
          caixaId: caixaAberto.id,
          usuarioId,
          clienteId: clienteId ? parseInt(clienteId) : null,
          subtotal,
          desconto: desconto ? parseFloat(desconto) : 0,
          total: totalFinal,
          formaPagamento,
          itens: {
            create: itensProntos
          }
        },
        include: { itens: true }
      });

      return venda;
    });

    res.status(201).json({ ok: true, data: resultado });
  } catch (error) {
    if (error.message.includes('Estoque') || error.message.includes('inativo') || error.message.includes('não encontrado')) {
      return res.status(400).json({ ok: false, message: error.message });
    }
    next(error);
  }
};

const listar = async (req, res, next) => {
  try {
    const vendas = await prisma.venda.findMany({
      include: { usuario: { select: { nome: true } }, cliente: { select: { nome: true } } },
      orderBy: { criadoEm: 'desc' }
    });
    res.json({ ok: true, data: vendas });
  } catch (error) {
    next(error);
  }
};

const buscarPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const venda = await prisma.venda.findUnique({
      where: { id: parseInt(id) },
      include: { 
        itens: true, 
        usuario: { select: { nome: true } }, 
        cliente: { select: { nome: true } },
        caixa: true
      }
    });

    if (!venda) {
      return res.status(404).json({ ok: false, message: 'Venda não encontrada' });
    }

    res.json({ ok: true, data: venda });
  } catch (error) {
    next(error);
  }
};

const cancelar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.usuarioId;

    const venda = await prisma.venda.findUnique({
      where: { id: parseInt(id) },
      include: { itens: true }
    });

    if (!venda) {
      return res.status(404).json({ ok: false, message: 'Venda não encontrada' });
    }

    if (venda.status === 'CANCELADA') {
      return res.status(400).json({ ok: false, message: 'Venda já está cancelada' });
    }

    const resultado = await prisma.$transaction(async (tx) => {
      // 1. Atualizar status da venda
      const vendaCancelada = await tx.venda.update({
        where: { id: parseInt(id) },
        data: { status: 'CANCELADA', canceladoEm: new Date() }
      });

      // 2. Devolver estoque dos produtos
      for (const item of venda.itens) {
        const produto = await tx.produto.findUnique({ where: { id: item.produtoId } });
        if (produto && produto.controlaEstoque) {
          await tx.produto.update({
            where: { id: produto.id },
            data: { estoqueAtual: produto.estoqueAtual + item.quantidade }
          });

          await tx.movimentacaoEstoque.create({
            data: {
              produtoId: produto.id,
              tipo: 'CANCELAMENTO',
              quantidade: item.quantidade,
              motivo: `Cancelamento da Venda ${venda.numeroVenda}`,
              usuarioId
            }
          });
        }
      }

      return vendaCancelada;
    });

    res.json({ ok: true, data: resultado });
  } catch (error) {
    next(error);
  }
};

const relatorioDia = async (req, res, next) => {
  try {
    const hojeStart = new Date();
    hojeStart.setHours(0, 0, 0, 0);

    const hojeEnd = new Date();
    hojeEnd.setHours(23, 59, 59, 999);

    const vendas = await prisma.venda.findMany({
      where: {
        criadoEm: { gte: hojeStart, lte: hojeEnd }
      },
      include: { itens: true }
    });

    res.json({ ok: true, data: vendas });
  } catch (error) {
    next(error);
  }
};

const relatorioPeriodo = async (req, res, next) => {
  try {
    const { inicio, fim } = req.query;

    if (!inicio || !fim) {
      return res.status(400).json({ ok: false, message: 'Data de início e fim são obrigatórias' });
    }

    const vendas = await prisma.venda.findMany({
      where: {
        criadoEm: { 
          gte: new Date(inicio), 
          lte: new Date(fim) 
        }
      },
      include: { itens: true }
    });

    res.json({ ok: true, data: vendas });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  criar,
  listar,
  buscarPorId,
  cancelar,
  relatorioDia,
  relatorioPeriodo
};
