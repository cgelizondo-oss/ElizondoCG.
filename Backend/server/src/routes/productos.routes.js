const express = require('express');
const router = express.Router();
const {
    getByCodigoBarras,
    getProductos,
    createProductoConVariante,
    addVariante,
    updateVariante
} = require('../controllers/productos.controller');

// Definición de Endpoints
router.get('/', getProductos);
router.get('/escaneo/:codigo', getByCodigoBarras); // Usado por el escáner
router.post('/', createProductoConVariante);
router.post('/:producto_id/variantes', addVariante);
router.put('/variantes/:id', updateVariante);

module.exports = router;