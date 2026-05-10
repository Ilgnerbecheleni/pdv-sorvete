const prisma = require('../config/prisma');

const criar = async (req, res, next) => {
  try {
    const { 
      nome, descricao, codigoBarras, categoriaId, 
      tipoVenda, precoVenda, precoCusto, estoqueAtual, 
      estoqueMinimo, controlaEstoque, ativo, imagemUrl 
    } = req.body;

    if (!nome || !categoriaId || precoVenda === undefined) {
      return res.status(400).json({ ok: false, message: 'Nome, categoria e preço de venda são obrigatórios' });
    }

    const produto = await prisma.produto.create({
      data: {
        nome,
        descricao,
        codigoBarras,
        categoriaId: parseInt(categoriaId),
        tipoVenda: tipoVenda || 'UNIDADE',
        precoVenda: parseFloat(precoVenda),
        precoCusto: precoCusto ? parseFloat(precoCusto) : null,
        estoqueAtual: estoqueAtual ? parseFloat(estoqueAtual) : 0,
        estoqueMinimo: estoqueMinimo ? parseFloat(estoqueMinimo) : 0,
        controlaEstoque: controlaEstoque !== undefined ? controlaEstoque : true,
        ativo: ativo !== undefined ? ativo : true,
        imagemUrl
      }
    });

    res.status(201).json({ ok: true, data: produto });
  } catch (error) {
    next(error);
  }
};

const listar = async (req, res, next) => {
  try {
    const { apenasAtivos, busca } = req.query;
    
    let where = {};
    
    if (apenasAtivos === 'true') {
      where.ativo = true;
    }

    if (busca) {
      where.OR = [
        { nome: { contains: busca } },
        { codigoBarras: { contains: busca } }
      ];
    }

    const produtos = await prisma.produto.findMany({ 
      where,
      include: { categoria: true }
    });
    
    res.json({ ok: true, data: produtos });
  } catch (error) {
    next(error);
  }
};

const buscarPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const produto = await prisma.produto.findUnique({
      where: { id: parseInt(id) },
      include: { categoria: true }
    });

    if (!produto) {
      return res.status(404).json({ ok: false, message: 'Produto não encontrado' });
    }

    res.json({ ok: true, data: produto });
  } catch (error) {
    next(error);
  }
};

const atualizar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dataToUpdate = { ...req.body };

    // Formatando valores numéricos se existirem no payload
    if (dataToUpdate.categoriaId) dataToUpdate.categoriaId = parseInt(dataToUpdate.categoriaId);
    if (dataToUpdate.precoVenda !== undefined) dataToUpdate.precoVenda = parseFloat(dataToUpdate.precoVenda);
    if (dataToUpdate.precoCusto !== undefined) dataToUpdate.precoCusto = parseFloat(dataToUpdate.precoCusto);
    if (dataToUpdate.estoqueAtual !== undefined) dataToUpdate.estoqueAtual = parseFloat(dataToUpdate.estoqueAtual);
    if (dataToUpdate.estoqueMinimo !== undefined) dataToUpdate.estoqueMinimo = parseFloat(dataToUpdate.estoqueMinimo);

    const produtoExistente = await prisma.produto.findUnique({
      where: { id: parseInt(id) }
    });

    if (!produtoExistente) {
      return res.status(404).json({ ok: false, message: 'Produto não encontrado' });
    }

    const produto = await prisma.produto.update({
      where: { id: parseInt(id) },
      data: dataToUpdate
    });

    res.json({ ok: true, data: produto });
  } catch (error) {
    next(error);
  }
};

const remover = async (req, res, next) => {
  try {
    const { id } = req.params;

    const produtoExistente = await prisma.produto.findUnique({
      where: { id: parseInt(id) },
      include: { _count: { select: { itensVenda: true, movimentacoes: true } } }
    });

    if (!produtoExistente) {
      return res.status(404).json({ ok: false, message: 'Produto não encontrado' });
    }

    if (produtoExistente._count.itensVenda > 0 || produtoExistente._count.movimentacoes > 0) {
      // Soft delete recomendado se há histórico
      await prisma.produto.update({
        where: { id: parseInt(id) },
        data: { ativo: false }
      });
      return res.json({ ok: true, data: { message: 'Produto inativado pois possui histórico de vendas ou movimentações' } });
    }

    await prisma.produto.delete({
      where: { id: parseInt(id) }
    });

    res.json({ ok: true, data: { message: 'Produto removido com sucesso' } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  criar,
  listar,
  buscarPorId,
  atualizar,
  remover
};
