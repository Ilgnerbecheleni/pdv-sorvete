const { Router } = require('express');
const caixaController = require('../controllers/caixa.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

router.use(authMiddleware);

router.post('/abrir', caixaController.abrir);
router.get('/aberto', caixaController.obterAberto);
router.get('/resumo', caixaController.resumo);
router.post('/fechar', caixaController.fechar);

module.exports = router;
