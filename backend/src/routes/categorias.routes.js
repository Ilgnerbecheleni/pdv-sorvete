const { Router } = require('express');
const categoriasController = require('../controllers/categorias.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

// Protegendo todas as rotas de categorias
router.use(authMiddleware);

router.post('/', categoriasController.criar);
router.get('/', categoriasController.listar);
router.get('/:id', categoriasController.buscarPorId);
router.put('/:id', categoriasController.atualizar);
router.delete('/:id', categoriasController.remover);

module.exports = router;
