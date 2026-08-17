const express = require('express');
const router = express.Router();
const {
    registrarVenta,
    getVentas,
    getVentaById
} = require('../controllers/ventas.controller');

// Definición de Endpoints
router.post('/', registrarVenta);
router.get('/', getVentas);
router.get('/:id', getVentaById);

module.exports = router;