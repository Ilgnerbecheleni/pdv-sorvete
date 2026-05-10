const prisma = require('../config/prisma');

const dia = async (req, res, next) => {
  try {
    const hojeStart = new Date();
    hojeStart.setHours(0, 0, 0, 0);

    const hojeEnd = new Date();
    hojeEnd.setHours(23, 59, 59, 999);

    const vendas = await prisma.venda.findMany({
      where: {
        criadoEm: { gte: hojeStart, lte: hojeEnd },
        status: 'FINALIZADA'
      },
      include: { itens: { include: { produto: true } } }
    });

    const totalVendido = vendas.reduce((acc, v) => acc + v.total, 0);
    const quantidadeVendas = vendas.length;
    const ticketMedio = quantidadeVendas > 0 ? totalVendido / quantidadeVendas : 0;

    const vendasPorFormaPagamento = vendas.reduce((acc, v) => {
      acc[v.formaPagamento] = (acc[v.formaPagamento] || 0) + v.total;
      return acc;
    }, {});

    const porFormaPagamento = Object.entries(vendasPorFormaPagamento).map(([formaPagamento, total]) => ({
      formaPagamento,
      total
    }));

    const totalDinheiro = vendasPorFormaPagamento['DINHEIRO'] || 0;
    const totalPix = vendasPorFormaPagamento['PIX'] || 0;
    const totalCartao = (vendasPorFormaPagamento['CARTAO_CREDITO'] || 0) + (vendasPorFormaPagamento['CARTAO_DEBITO'] || 0);

    // Produtos mais vendidos
    const qtdPorProduto = {};
    for (const venda of vendas) {
      for (const item of venda.itens) {
        if (!qtdPorProduto[item.produtoId]) {
          qtdPorProduto[item.produtoId] = {
            produto: item.produto,
            quantidade: 0,
            total: 0
          };
        }
        qtdPorProduto[item.produtoId].quantidade += item.quantidade;
        qtdPorProduto[item.produtoId].total += item.totalItem;
      }
    }

    const maisVendidos = Object.values(qtdPorProduto)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 10);

    // Produtos com estoque baixo
    const config = await prisma.configuracao.findFirst();
    let produtosEstoqueBaixo = [];

    if (config && config.usaControleEstoque) {
      const todosProdutos = await prisma.produto.findMany({
        where: {
          controlaEstoque: true,
          ativo: true,
        }
      });
      
      produtosEstoqueBaixo = todosProdutos.filter(p => p.estoqueAtual <= p.estoqueMinimo);
    }

    // Caixa aberto
    const caixaAberto = await prisma.caixa.findFirst({
      where: { status: 'ABERTO' }
    });

    res.json({
      ok: true,
      data: {
        totalVendido,
        quantidadeVendas,
        ticketMedio,
        caixaAberto: !!caixaAberto,
        totalDinheiro,
        totalPix,
        totalCartao,
        produtosEstoqueBaixo,
        maisVendidos,
        porFormaPagamento
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  dia
};
