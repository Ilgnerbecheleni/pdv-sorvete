const express = require('express');
const router = express.Router();
const mesasController = require('../controllers/mesas.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

router.get('/', mesasController.listar);
router.post('/', mesasController.criar);
router.get('/:id', mesasController.buscarPorId);
router.put('/:id', mesasController.atualizar);
router.delete('/:id', mesasController.remover);

module.exports = router;
