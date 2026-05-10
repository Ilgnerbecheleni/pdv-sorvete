const prisma = require('../config/prisma');

const buscar = async (req, res, next) => {
  try {
    let configuracao = await prisma.configuracao.findFirst();

    if (!configuracao) {
      configuracao = await prisma.configuracao.create({
        data: {
          nomeEstabelecimento: 'Meu Estabelecimento',
          usaControleEstoque: true,
          permiteVendaSemEstoque: false
        }
      });
    }

    res.json({ ok: true, data: configuracao });
  } catch (error) {
    next(error);
  }
};

const atualizar = async (req, res, next) => {
  try {
    const { 
      nomeEstabelecimento, cnpj, telefone, endereco, 
      mensagemCupom, usaControleEstoque, permiteVendaSemEstoque 
    } = req.body;

    let configuracao = await prisma.configuracao.findFirst();

    if (!configuracao) {
      return res.status(404).json({ ok: false, message: 'Configuração não encontrada' });
    }

    configuracao = await prisma.configuracao.update({
      where: { id: configuracao.id },
      data: {
        nomeEstabelecimento,
        cnpj,
        telefone,
        endereco,
        mensagemCupom,
        usaControleEstoque,
        permiteVendaSemEstoque
      }
    });

    res.json({ ok: true, data: configuracao });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  buscar,
  atualizar
};
