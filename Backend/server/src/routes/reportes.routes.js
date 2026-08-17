const express = require('express');
const router = express.Router();
const { getReporteMensualPorCategoria } = require('../controllers/reportes.controller');

// GET /api/reportes/mensual-categorias?mes=08&anio=2026
router.get('/mensual-categorias', getReporteMensualPorCategoria);

module.exports = router;