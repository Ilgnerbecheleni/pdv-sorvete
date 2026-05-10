const prisma = require('../config/prisma');

const listar = async (req, res, next) => {
  try {
    const mesas = await prisma.mesa.findMany({
      orderBy: { numero: 'asc' },
      include: {
        pedidos: {
          where: { status: 'ABERTO' },
          include: {
            itens: { include: { produto: true } }
          }
        }
      }
    });
    res.json({ ok: true, data: mesas });
  } catch (error) {
    next(error);
  }
};

const buscarPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const mesa = await prisma.mesa.findUnique({
      where: { id: parseInt(id) },
      include: {
        pedidos: {
          where: { status: 'ABERTO' },
          include: {
            itens: { include: { produto: true } }
          }
        }
      }
    });

    if (!mesa) {
      return res.status(404).json({ ok: false, message: 'Mesa não encontrada' });
    }

    res.json({ ok: true, data: mesa });
  } catch (error) {
    next(error);
  }
};

const criar = async (req, res, next) => {
  try {
    const { numero, capacidade } = req.body;

    if (!numero) {
      return res.status(400).json({ ok: false, message: 'Número da mesa é obrigatório' });
    }

    const mesaExistente = await prisma.mesa.findUnique({ where: { numero } });
    if (mesaExistente) {
      return res.status(400).json({ ok: false, message: 'Já existe uma mesa com esse número' });
    }

    const mesa = await prisma.mesa.create({
      data: {
        numero,
        capacidade: capacidade ? parseInt(capacidade) : null,
      }
    });

    res.status(201).json({ ok: true, data: mesa });
  } catch (error) {
    next(error);
  }
};

const atualizar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { numero, capacidade, ativo } = req.body;

    const mesa = await prisma.mesa.findUnique({ where: { id: parseInt(id) } });
    if (!mesa) {
      return res.status(404).json({ ok: false, message: 'Mesa não encontrada' });
    }

    if (numero && numero !== mesa.numero) {
      const mesaExistente = await prisma.mesa.findUnique({ where: { numero } });
      if (mesaExistente) {
        return res.status(400).json({ ok: false, message: 'Já existe uma mesa com esse número' });
      }
    }

    const mesaAtualizada = await prisma.mesa.update({
      where: { id: parseInt(id) },
      data: {
        numero: numero !== undefined ? numero : mesa.numero,
        capacidade: capacidade !== undefined ? parseInt(capacidade) : mesa.capacidade,
        ativo: ativo !== undefined ? ativo : mesa.ativo,
      }
    });

    res.json({ ok: true, data: mesaAtualizada });
  } catch (error) {
    next(error);
  }
};

const remover = async (req, res, next) => {
  try {
    const { id } = req.params;

    const mesa = await prisma.mesa.findUnique({
      where: { id: parseInt(id) },
      include: { pedidos: true }
    });

    if (!mesa) {
      return res.status(404).json({ ok: false, message: 'Mesa não encontrada' });
    }

    if (mesa.pedidos.length > 0) {
      return res.status(400).json({ ok: false, message: 'Não é possível remover uma mesa que já possui pedidos vinculados. Considere inativá-la.' });
    }

    await prisma.mesa.delete({ where: { id: parseInt(id) } });

    res.json({ ok: true, message: 'Mesa removida com sucesso' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  remover
};
