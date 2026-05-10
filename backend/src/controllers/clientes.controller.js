const prisma = require('../config/prisma');

const criar = async (req, res, next) => {
  try {
    const { nome, telefone, email, documento, endereco, ativo } = req.body;

    if (!nome) {
      return res.status(400).json({ ok: false, message: 'O nome do cliente é obrigatório' });
    }

    const cliente = await prisma.cliente.create({
      data: { nome, telefone, email, documento, endereco, ativo: ativo !== undefined ? ativo : true }
    });

    res.status(201).json({ ok: true, data: cliente });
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
        { documento: { contains: busca } },
        { email: { contains: busca } }
      ];
    }

    const clientes = await prisma.cliente.findMany({ where });
    res.json({ ok: true, data: clientes });
  } catch (error) {
    next(error);
  }
};

const buscarPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cliente = await prisma.cliente.findUnique({
      where: { id: parseInt(id) }
    });

    if (!cliente) {
      return res.status(404).json({ ok: false, message: 'Cliente não encontrado' });
    }

    res.json({ ok: true, data: cliente });
  } catch (error) {
    next(error);
  }
};

const atualizar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nome, telefone, email, documento, endereco, ativo } = req.body;

    const clienteExistente = await prisma.cliente.findUnique({
      where: { id: parseInt(id) }
    });

    if (!clienteExistente) {
      return res.status(404).json({ ok: false, message: 'Cliente não encontrado' });
    }

    const cliente = await prisma.cliente.update({
      where: { id: parseInt(id) },
      data: { nome, telefone, email, documento, endereco, ativo }
    });

    res.json({ ok: true, data: cliente });
  } catch (error) {
    next(error);
  }
};

const remover = async (req, res, next) => {
  try {
    const { id } = req.params;

    const clienteExistente = await prisma.cliente.findUnique({
      where: { id: parseInt(id) },
      include: { _count: { select: { vendas: true } } }
    });

    if (!clienteExistente) {
      return res.status(404).json({ ok: false, message: 'Cliente não encontrado' });
    }

    if (clienteExistente._count.vendas > 0) {
      await prisma.cliente.update({
        where: { id: parseInt(id) },
        data: { ativo: false }
      });
      return res.json({ ok: true, data: { message: 'Cliente inativado pois possui histórico de vendas' } });
    }

    await prisma.cliente.delete({
      where: { id: parseInt(id) }
    });

    res.json({ ok: true, data: { message: 'Cliente removido com sucesso' } });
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
