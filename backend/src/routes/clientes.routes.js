const { Router } = require('express');
const clientesController = require('../controllers/clientes.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = Router();

router.use(authMiddleware);

router.post('/', clientesController.criar);
router.get('/', clientesController.listar);
router.get('/:id', clientesController.buscarPorId);
router.put('/:id', clientesController.atualizar);
router.delete('/:id', clientesController.remover);

module.exports = router;
