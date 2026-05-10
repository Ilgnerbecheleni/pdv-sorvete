const prisma = require('../config/prisma');

const movimentar = async (req, res, next) => {
  try {
    const { produtoId, tipo, quantidade, motivo } = req.body;
    const usuarioId = req.usuarioId;

    if (!produtoId || !tipo || quantidade === undefined) {
      return res.status(400).json({ ok: false, message: 'Produto, tipo e quantidade são obrigatórios' });
    }

    if (!['ENTRADA', 'SAIDA', 'AJUSTE', 'CANCELAMENTO'].includes(tipo)) {
      return res.status(400).json({ ok: false, message: 'Tipo de movimentação inválido' });
    }

    const produto = await prisma.produto.findUnique({ where: { id: parseInt(produtoId) } });

    if (!produto) {
      return res.status(404).json({ ok: false, message: 'Produto não encontrado' });
    }

    let novoEstoque = produto.estoqueAtual;
    const qtd = parseFloat(quantidade);

    if (tipo === 'ENTRADA' || tipo === 'CANCELAMENTO') {
      novoEstoque += qtd;
    } else if (tipo === 'SAIDA') {
      novoEstoque -= qtd;
    } else if (tipo === 'AJUSTE') {
      // No AJUSTE, a quantidade informada pode ser a diferença ou o valor absoluto?
      // Aqui consideraremos que a quantidade é o valor a adicionar/remover, 
      // ou seja, se for ajuste negativo, vem com sinal -, se positivo, +.
      novoEstoque += qtd;
    }

    const result = await prisma.$transaction(async (tx) => {
      const movimentacao = await tx.movimentacaoEstoque.create({
        data: {
          produtoId: parseInt(produtoId),
          tipo,
          quantidade: qtd,
          motivo,
          usuarioId
        }
      });

      await tx.produto.update({
        where: { id: parseInt(produtoId) },
        data: { estoqueAtual: novoEstoque }
      });

      return movimentacao;
    });

    res.status(201).json({ ok: true, data: result });
  } catch (error) {
    next(error);
  }
};

const historicoPorProduto = async (req, res, next) => {
  try {
    const { id } = req.params;

    const movimentacoes = await prisma.movimentacaoEstoque.findMany({
      where: { produtoId: parseInt(id) },
      include: { usuario: { select: { nome: true } } },
      orderBy: { criadoEm: 'desc' }
    });

    const formatadas = movimentacoes.map(m => ({
      ...m,
      createdAt: m.criadoEm
    }));

    res.json({ ok: true, data: formatadas });
  } catch (error) {
    next(error);
  }
};

const entrada = async (req, res, next) => {
  req.body.tipo = 'ENTRADA';
  return movimentar(req, res, next);
};

const ajuste = async (req, res, next) => {
  req.body.tipo = 'AJUSTE';
  return movimentar(req, res, next);
};

module.exports = {
  movimentar,
  historicoPorProduto,
  entrada,
  ajuste
};
