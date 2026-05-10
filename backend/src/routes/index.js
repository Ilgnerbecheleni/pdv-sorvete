const { Router } = require('express');
const authRoutes = require('./auth.routes');
// outras rotas serão importadas aqui

const categoriasRoutes = require('./categorias.routes');
const produtosRoutes = require('./produtos.routes');
const clientesRoutes = require('./clientes.routes');
const configuracoesRoutes = require('./configuracoes.routes');
const caixaRoutes = require('./caixa.routes');
const estoqueRoutes = require('./estoque.routes');
const vendasRoutes = require('./vendas.routes');
const dashboardRoutes = require('./dashboard.routes');
const mesasRoutes = require('./mesas.routes');
const pedidosRoutes = require('./pedidos.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/categorias', categoriasRoutes);
router.use('/produtos', produtosRoutes);
router.use('/clientes', clientesRoutes);
router.use('/configuracoes', configuracoesRoutes);
router.use('/caixa', caixaRoutes);
router.use('/estoque', estoqueRoutes);
router.use('/vendas', vendasRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/mesas', mesasRoutes);
router.use('/pedidos', pedidosRoutes);

module.exports = router;
