const { Router } = require('express');
const vendasController = require('../controllers/vendas.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

router.use(authMiddleware);

router.post('/', vendasController.criar);
router.get('/', vendasController.listar);
router.get('/relatorio/dia', vendasController.relatorioDia);
router.get('/relatorio/periodo', vendasController.relatorioPeriodo);
router.get('/:id', vendasController.buscarPorId);
router.post('/:id/cancelar', vendasController.cancelar);

module.exports = router;
