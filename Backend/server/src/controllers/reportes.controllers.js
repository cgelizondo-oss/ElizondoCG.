const db = require('../config/database');

// 1. Reporte Mensual agrupado por Categoría
const getReporteMensualPorCategoria = (req, res) => {
    try {
        const { mes, anio } = req.query;

        // Si no se envían mes o año, tomar el mes/año actual
        const fechaActual = new Date();
        const mesConsulta = mes ? String(mes).padStart(2, '0') : String(fechaActual.getMonth() + 1).padStart(2, '0');
        const anioConsulta = anio ? String(anio) : String(fechaActual.getFullYear());

        const periodoConsulta = `${anioConsulta}-${mesConsulta}`; // Formato "YYYY-MM"

        const stmt = db.prepare(`
            SELECT 
                c.id AS categoria_id,
                c.nombre AS categoria,
                SUM(dv.cantidad) AS total_unidades_vendidas,
                SUM(dv.subtotal) AS total_facturado,
                SUM(dv.subtotal - (dv.costo_unitario_historico * dv.cantidad)) AS ganancia_estimada
            FROM detalle_ventas dv
            INNER JOIN ventas v ON dv.venta_id = v.id
            INNER JOIN producto_variantes pv ON dv.producto_variante_id = pv.id
            INNER JOIN productos p ON pv.producto_id = p.id
            INNER JOIN categorias c ON p.categoria_id = c.id
            WHERE strftime('%Y-%m', v.fecha_hora) = ?
            GROUP BY c.id, c.nombre
            ORDER BY total_facturado DESC
        `);

        const reporte = stmt.all(periodoConsulta);

        // Calcular totales generales del mes
        const totalesGenerales = reporte.reduce(
            (acc, curr) => {
                acc.unidades += curr.total_unidades_vendidas;
                acc.facturado += curr.total_facturado;
                acc.ganancia += curr.ganancia_estimada;
                return acc;
            },
            { unidades: 0, facturado: 0, ganancia: 0 }
        );

        res.json({
            periodo: periodoConsulta,
            totales_generales: totalesGenerales,
            detalle_por_categoria: reporte
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al generar el reporte mensual', detalle: error.message });
    }
};

module.exports = {
    getReporteMensualPorCategoria
};