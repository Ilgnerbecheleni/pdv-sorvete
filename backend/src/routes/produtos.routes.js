const { Router } = require('express');
const produtosController = require('../controllers/produtos.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

// Protegendo todas as rotas de produtos
router.use(authMiddleware);

router.post('/', produtosController.criar);
router.get('/', produtosController.listar);
router.get('/:id', produtosController.buscarPorId);
router.put('/:id', produtosController.atualizar);
router.delete('/:id', produtosController.remover);

module.exports = router;
