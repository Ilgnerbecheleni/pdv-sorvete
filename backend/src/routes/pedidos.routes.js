const express = require('express');
const router = express.Router();
const pedidosController = require('../controllers/pedidos.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

router.post('/abrir', pedidosController.abrirMesa);
router.post('/item', pedidosController.adicionarItem);
router.delete('/item/:id', pedidosController.removerItem);
router.post('/fechar', pedidosController.fecharMesa);

module.exports = router;
