const prisma = require('../config/prisma');
const crypto = require('crypto');

const obterPedidoAberto = async (mesaId) => {
  return prisma.pedido.findFirst({
    where: { mesaId: parseInt(mesaId), status: 'ABERTO' },
    include: { itens: { include: { produto: true } } }
  });
};

const abrirMesa = async (req, res, next) => {
  try {
    const { mesaId } = req.body;

    const mesa = await prisma.mesa.findUnique({ where: { id: parseInt(mesaId) } });
    if (!mesa) return res.status(404).json({ ok: false, message: 'Mesa não encontrada' });

    let pedido = await obterPedidoAberto(mesaId);
    
    if (!pedido) {
      pedido = await prisma.$transaction(async (tx) => {
        const novoPedido = await tx.pedido.create({
          data: { mesaId: mesa.id }
        });

        await tx.mesa.update({
          where: { id: mesa.id },
          data: { status: 'OCUPADA' }
        });

        return novoPedido;
      });
    }

    res.status(201).json({ ok: true, data: pedido });
  } catch (error) {
    next(error);
  }
};

const adicionarItem = async (req, res, next) => {
  try {
    const { mesaId, produtoId, quantidade, observacao } = req.body;
    const usuarioId = req.usuarioId;

    if (!mesaId || !produtoId || !quantidade) {
      return res.status(400).json({ ok: false, message: 'Mesa, produto e quantidade são obrigatórios' });
    }

    const configuracao = await prisma.configuracao.findFirst();
    const produto = await prisma.produto.findUnique({ where: { id: parseInt(produtoId) } });

    if (!produto) return res.status(404).json({ ok: false, message: 'Produto não encontrado' });
    if (!produto.ativo) return res.status(400).json({ ok: false, message: 'Produto inativo' });

    const qtd = parseFloat(quantidade);

    if (configuracao && configuracao.usaControleEstoque && produto.controlaEstoque) {
      if (!configuracao.permiteVendaSemEstoque && produto.estoqueAtual < qtd) {
        return res.status(400).json({ ok: false, message: `Estoque insuficiente. Disponível: ${produto.estoqueAtual}` });
      }
    }

    const resultado = await prisma.$transaction(async (tx) => {
      let pedido = await tx.pedido.findFirst({
        where: { mesaId: parseInt(mesaId), status: 'ABERTO' }
      });

      if (!pedido) {
        pedido = await tx.pedido.create({ data: { mesaId: parseInt(mesaId) } });
        await tx.mesa.update({ where: { id: parseInt(mesaId) }, data: { status: 'OCUPADA' } });
      }

      const totalItem = produto.precoVenda * qtd;

      const novoItem = await tx.itemPedido.create({
        data: {
          pedidoId: pedido.id,
          produtoId: produto.id,
          quantidade: qtd,
          precoUnitario: produto.precoVenda,
          totalItem,
          observacao
        }
      });

      await tx.pedido.update({
        where: { id: pedido.id },
        data: { subtotal: pedido.subtotal + totalItem }
      });

      if (produto.controlaEstoque) {
        await tx.produto.update({
          where: { id: produto.id },
          data: { estoqueAtual: produto.estoqueAtual - qtd }
        });

        await tx.movimentacaoEstoque.create({
          data: {
            produtoId: produto.id,
            tipo: 'SAIDA',
            quantidade: qtd,
            motivo: `Lançamento na mesa ${mesaId}`,
            usuarioId
          }
        });
      }

      return await tx.pedido.findUnique({
        where: { id: pedido.id },
        include: { itens: { include: { produto: true } }, mesa: true }
      });
    });

    res.json({ ok: true, data: resultado });
  } catch (error) {
    next(error);
  }
};

const removerItem = async (req, res, next) => {
  try {
    const { id } = req.params; // ItemPedido ID
    const usuarioId = req.usuarioId;

    const item = await prisma.itemPedido.findUnique({
      where: { id: parseInt(id) },
      include: { pedido: true, produto: true }
    });

    if (!item) return res.status(404).json({ ok: false, message: 'Item não encontrado' });
    if (item.pedido.status !== 'ABERTO') return res.status(400).json({ ok: false, message: 'O pedido não está aberto' });

    const resultado = await prisma.$transaction(async (tx) => {
      await tx.itemPedido.delete({ where: { id: item.id } });

      await tx.pedido.update({
        where: { id: item.pedidoId },
        data: { subtotal: item.pedido.subtotal - item.totalItem }
      });

      if (item.produto.controlaEstoque) {
        await tx.produto.update({
          where: { id: item.produto.id },
          data: { estoqueAtual: item.produto.estoqueAtual + item.quantidade }
        });

        await tx.movimentacaoEstoque.create({
          data: {
            produtoId: item.produto.id,
            tipo: 'ENTRADA',
            quantidade: item.quantidade,
            motivo: `Cancelamento de item na mesa ${item.pedido.mesaId}`,
            usuarioId
          }
        });
      }

      return await tx.pedido.findUnique({
        where: { id: item.pedidoId },
        include: { itens: { include: { produto: true } }, mesa: true }
      });
    });

    res.json({ ok: true, data: resultado });
  } catch (error) {
    next(error);
  }
};

const fecharMesa = async (req, res, next) => {
  try {
    const { mesaId, formaPagamento, desconto, clienteId } = req.body;
    const usuarioId = req.usuarioId;

    if (!formaPagamento) {
      return res.status(400).json({ ok: false, message: 'Forma de pagamento é obrigatória' });
    }

    const caixaAberto = await prisma.caixa.findFirst({ where: { status: 'ABERTO' } });
    if (!caixaAberto) {
      return res.status(400).json({ ok: false, message: 'Nenhum caixa aberto para finalizar a venda' });
    }

    const pedido = await prisma.pedido.findFirst({
      where: { mesaId: parseInt(mesaId), status: 'ABERTO' },
      include: { itens: { include: { produto: true } } }
    });

    if (!pedido || pedido.itens.length === 0) {
      return res.status(400).json({ ok: false, message: 'Mesa não possui pedido aberto ou está vazia' });
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const valorDesconto = desconto ? parseFloat(desconto) : 0;
      const totalFinal = pedido.subtotal - valorDesconto;

      const itensVenda = pedido.itens.map(item => ({
        produtoId: item.produtoId,
        nomeProduto: item.produto.nome,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
        totalItem: item.totalItem,
        tipoVenda: item.produto.tipoVenda
      }));

      // Criar Venda final (sem baixar estoque de novo, pois já foi baixado no momento de adicionar o item)
      const venda = await tx.venda.create({
        data: {
          numeroVenda: Date.now().toString() + crypto.randomBytes(2).toString('hex'),
          caixaId: caixaAberto.id,
          usuarioId,
          clienteId: clienteId ? parseInt(clienteId) : null,
          subtotal: pedido.subtotal,
          desconto: valorDesconto,
          total: totalFinal,
          formaPagamento,
          itens: {
            create: itensVenda
          }
        }
      });

      // Fechar pedido e liberar mesa
      await tx.pedido.update({
        where: { id: pedido.id },
        data: { status: 'FECHADO' }
      });

      await tx.mesa.update({
        where: { id: parseInt(mesaId) },
        data: { status: 'LIVRE' }
      });

      return venda;
    });

    res.json({ ok: true, data: resultado });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  abrirMesa,
  adicionarItem,
  removerItem,
  fecharMesa
};
