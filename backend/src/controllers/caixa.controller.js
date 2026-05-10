const prisma = require('../config/prisma');

const abrir = async (req, res, next) => {
  try {
    const { valorInicial } = req.body;
    const usuarioId = req.usuarioId;

    if (valorInicial === undefined) {
      return res.status(400).json({ ok: false, message: 'O valor inicial é obrigatório' });
    }

    const caixaAberto = await prisma.caixa.findFirst({
      where: { status: 'ABERTO' }
    });

    if (caixaAberto) {
      return res.status(400).json({ ok: false, message: 'Já existe um caixa aberto' });
    }

    const caixa = await prisma.caixa.create({
      data: {
        usuarioAberturaId: usuarioId,
        valorInicial: parseFloat(valorInicial),
        status: 'ABERTO'
      }
    });

    res.status(201).json({ ok: true, data: caixa });
  } catch (error) {
    next(error);
  }
};

const obterAberto = async (req, res, next) => {
  try {
    const caixa = await prisma.caixa.findFirst({
      where: { status: 'ABERTO' },
      include: {
        usuarioAbertura: { select: { nome: true } }
      }
    });

    if (!caixa) {
      return res.json({ ok: true, data: null });
    }

    res.json({ ok: true, data: caixa });
  } catch (error) {
    next(error);
  }
};

const resumo = async (req, res, next) => {
  try {
    const caixa = await prisma.caixa.findFirst({
      where: { status: 'ABERTO' }
    });

    if (!caixa) {
      return res.json({
        ok: true,
        data: {
          totalVendido: 0,
          quantidadeVendas: 0,
          valorCalculado: 0,
          porFormaPagamento: []
        }
      });
    }

    const vendas = await prisma.venda.findMany({
      where: { caixaId: caixa.id, status: 'FINALIZADA' }
    });

    const pagamentos = vendas.reduce((acc, venda) => {
      acc[venda.formaPagamento] = (acc[venda.formaPagamento] || 0) + venda.total;
      return acc;
    }, {});

    const porFormaPagamento = Object.entries(pagamentos).map(([formaPagamento, total]) => ({ formaPagamento, total }));

    const totalVendido = vendas.reduce((acc, venda) => acc + venda.total, 0);
    const quantidadeVendas = vendas.length;
    const valorCalculado = caixa.valorInicial + totalVendido;

    res.json({
      ok: true,
      data: {
        caixaId: caixa.id,
        valorInicial: caixa.valorInicial,
        totalVendido,
        quantidadeVendas,
        valorCalculado,
        porFormaPagamento
      }
    });
  } catch (error) {
    next(error);
  }
};

const fechar = async (req, res, next) => {
  try {
    const { valorFinalInformado } = req.body;
    const usuarioId = req.usuarioId;

    if (valorFinalInformado === undefined) {
      return res.status(400).json({ ok: false, message: 'O valor final informado é obrigatório' });
    }

    const caixa = await prisma.caixa.findFirst({
      where: { status: 'ABERTO' }
    });

    if (!caixa) {
      return res.status(400).json({ ok: false, message: 'Nenhum caixa aberto para fechar' });
    }

    const vendas = await prisma.venda.findMany({
      where: { caixaId: caixa.id, status: 'FINALIZADA' }
    });

    const totalVendido = vendas.reduce((acc, venda) => acc + venda.total, 0);
    const valorCalculado = caixa.valorInicial + totalVendido;
    const diferenca = parseFloat(valorFinalInformado) - valorCalculado;

    const caixaFechado = await prisma.caixa.update({
      where: { id: caixa.id },
      data: {
        usuarioFechamentoId: usuarioId,
        valorFinalInformado: parseFloat(valorFinalInformado),
        valorCalculado,
        diferenca,
        status: 'FECHADO',
        fechadoEm: new Date()
      }
    });

    res.json({ ok: true, data: caixaFechado });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  abrir,
  obterAberto,
  resumo,
  fechar
};
