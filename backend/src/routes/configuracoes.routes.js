const { Router } = require('express');
const configuracoesController = require('../controllers/configuracoes.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

router.use(authMiddleware);

router.get('/', configuracoesController.buscar);
router.put('/', configuracoesController.atualizar);

module.exports = router;
