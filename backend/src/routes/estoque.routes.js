const { Router } = require('express');
const estoqueController = require('../controllers/estoque.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

router.use(authMiddleware);

router.post('/movimentar', estoqueController.movimentar);
router.post('/entrada', estoqueController.entrada);
router.post('/ajuste', estoqueController.ajuste);
router.get('/produto/:id', estoqueController.historicoPorProduto);

module.exports = router;
