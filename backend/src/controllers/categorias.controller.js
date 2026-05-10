const prisma = require('../config/prisma');

const criar = async (req, res, next) => {
  try {
    const { nome, descricao, ativo } = req.body;

    if (!nome) {
      return res.status(400).json({ ok: false, message: 'O nome da categoria é obrigatório' });
    }

    const categoria = await prisma.categoria.create({
      data: { nome, descricao, ativo: ativo !== undefined ? ativo : true }
    });

    res.status(201).json({ ok: true, data: categoria });
  } catch (error) {
    next(error);
  }
};

const listar = async (req, res, next) => {
  try {
    const { apenasAtivos } = req.query;
    
    let where = {};
    if (apenasAtivos === 'true') {
      where.ativo = true;
    }

    const categorias = await prisma.categoria.findMany({ where });
    res.json({ ok: true, data: categorias });
  } catch (error) {
    next(error);
  }
};

const buscarPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const categoria = await prisma.categoria.findUnique({
      where: { id: parseInt(id) }
    });

    if (!categoria) {
      return res.status(404).json({ ok: false, message: 'Categoria não encontrada' });
    }

    res.json({ ok: true, data: categoria });
  } catch (error) {
    next(error);
  }
};

const atualizar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nome, descricao, ativo } = req.body;

    const categoriaExistente = await prisma.categoria.findUnique({
      where: { id: parseInt(id) }
    });

    if (!categoriaExistente) {
      return res.status(404).json({ ok: false, message: 'Categoria não encontrada' });
    }

    const categoria = await prisma.categoria.update({
      where: { id: parseInt(id) },
      data: { nome, descricao, ativo }
    });

    res.json({ ok: true, data: categoria });
  } catch (error) {
    next(error);
  }
};

const remover = async (req, res, next) => {
  try {
    const { id } = req.params;

    const categoriaExistente = await prisma.categoria.findUnique({
      where: { id: parseInt(id) },
      include: { _count: { select: { produtos: true } } }
    });

    if (!categoriaExistente) {
      return res.status(404).json({ ok: false, message: 'Categoria não encontrada' });
    }

    if (categoriaExistente._count.produtos > 0) {
      return res.status(400).json({ ok: false, message: 'Não é possível remover categoria que possui produtos vinculados' });
    }

    await prisma.categoria.delete({
      where: { id: parseInt(id) }
    });

    res.json({ ok: true, data: { message: 'Categoria removida com sucesso' } });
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
