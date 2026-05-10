const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // 1. Criar usuário admin
  const adminEmail = 'admin@pdv.com';
  let admin = await prisma.usuario.findUnique({ where: { email: adminEmail } });

  if (!admin) {
    const hashedPassword = await bcrypt.hash('123456', 10);
    admin = await prisma.usuario.create({
      data: {
        nome: 'Administrador',
        email: adminEmail,
        senha: hashedPassword,
        perfil: 'admin',
      },
    });
    console.log('Usuário admin criado com sucesso.');
  }

  // 2. Criar Configuração Inicial
  const config = await prisma.configuracao.findFirst();
  if (!config) {
    await prisma.configuracao.create({
      data: {
        nomeEstabelecimento: 'Meu PDV',
        usaControleEstoque: true,
        permiteVendaSemEstoque: false,
      },
    });
    console.log('Configurações iniciais criadas com sucesso.');
  }

  // 3. Criar Categorias de Exemplo
  const categorias = [
    { nome: 'Bebidas' },
    { nome: 'Salgados' },
    { nome: 'Sobremesas' }
  ];

  for (const cat of categorias) {
    const exists = await prisma.categoria.findFirst({ where: { nome: cat.nome } });
    if (!exists) {
      await prisma.categoria.create({ data: cat });
    }
  }

  // 4. Criar Produtos de Exemplo (Unidade e KG)
  const catBebidas = await prisma.categoria.findFirst({ where: { nome: 'Bebidas' } });
  const catSobremesas = await prisma.categoria.findFirst({ where: { nome: 'Sobremesas' } });

  if (catBebidas && catSobremesas) {
    const produtos = [
      {
        nome: 'Refrigerante Cola 350ml',
        categoriaId: catBebidas.id,
        tipoVenda: 'UNIDADE',
        precoVenda: 5.0,
        precoCusto: 2.5,
        estoqueAtual: 50,
      },
      {
        nome: 'Sorvete de Chocolate',
        categoriaId: catSobremesas.id,
        tipoVenda: 'KG',
        precoVenda: 45.0, // 45 reais o KG
        precoCusto: 20.0,
        estoqueAtual: 10, // 10 kg
      }
    ];

    for (const prod of produtos) {
      const exists = await prisma.produto.findFirst({ where: { nome: prod.nome } });
      if (!exists) {
        await prisma.produto.create({ data: prod });
      }
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
