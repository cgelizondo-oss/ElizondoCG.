const db = require('../config/database');

// 1. Registrar una nueva venta (Transacción Atómica)
const registrarVenta = (req, res) => {
    const { items, medio_pago } = req.body;

    // Validación básica de entrada
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'La venta debe contener al menos un producto' });
    }

    // Transacción de SQLite: si algo falla, revierte todo automáticamente
    const ejecutarVentaTransaccion = db.transaction(() => {
        let totalVenta = 0;
        const detallesAInsertar = [];

        // Preparamos las consultas necesarias
        const stmtBuscarVariante = db.prepare(`
            SELECT id, precio_venta, precio_costo, stock_actual 
            FROM producto_variantes 
            WHERE id = ?
        `);

        const stmtDescontarStock = db.prepare(`
            UPDATE producto_variantes 
            SET stock_actual = stock_actual - ? 
            WHERE id = ?
        `);

        // Validar cada ítem, verificar stock y calcular montos
        for (const item of items) {
            const { producto_variante_id, cantidad } = item;

            if (!producto_variante_id || !cantidad || cantidad <= 0) {
                throw new Error('Formato de producto o cantidad inválido');
            }

            const variante = stmtBuscarVariante.get(producto_variante_id);

            if (!variante) {
                throw new Error(`La variante con ID ${producto_variante_id} no existe`);
            }

            if (variante.stock_actual < cantidad) {
                throw new Error(`Stock insuficiente para el producto seleccionado (Stock actual: ${variante.stock_actual})`);
            }

            const subtotal = variante.precio_venta * cantidad;
            totalVenta += subtotal;

            detallesAInsertar.push({
                producto_variante_id,
                cantidad,
                precio_unitario_historico: variante.precio_venta,
                costo_unitario_historico: variante.precio_costo,
                subtotal
            });

            // Descontar del stock actual
            stmtDescontarStock.run(cantidad, producto_variante_id);
        }

        // Insertar en la cabecera de Ventas
        const stmtVenta = db.prepare(`
            INSERT INTO ventas (total, medio_pago) 
            VALUES (?, ?)
        `);
        const infoVenta = stmtVenta.run(totalVenta, medio_pago || 'Efectivo');
        const ventaId = infoVenta.lastInsertRowid;

        // Insertar renglones en DetalleVentas
        const stmtDetalle = db.prepare(`
            INSERT INTO detalle_ventas 
            (venta_id, producto_variante_id, cantidad, precio_unitario_historico, costo_unitario_historico, subtotal)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        for (const detalle of detallesAInsertar) {
            stmtDetalle.run(
                ventaId,
                detalle.producto_variante_id,
                detalle.cantidad,
                detalle.precio_unitario_historico,
                detalle.costo_unitario_historico,
                detalle.subtotal
            );
        }

        return { ventaId, total: totalVenta };
    });

    try {
        const resultado = ejecutarVentaTransaccion();
        res.status(201).json({
            message: 'Venta registrada con éxito',
            venta: resultado
        });
    } catch (error) {
        res.status(400).json({ 
            error: 'No se pudo procesar la venta', 
            detalle: error.message 
        });
    }
};

// 2. Obtener el historial de ventas
const getVentas = (req, res) => {
    try {
        const stmt = db.prepare(`
            SELECT id, fecha_hora, total, medio_pago 
            FROM ventas 
            ORDER BY fecha_hora DESC 
            LIMIT 100
        `);
        const ventas = stmt.all();
        res.json(ventas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener el historial de ventas', detalle: error.message });
    }
};

// 3. Obtener el detalle específico de una venta por ID
const getVentaById = (req, res) => {
    try {
        const { id } = req.params;

        const stmtVenta = db.prepare('SELECT * FROM ventas WHERE id = ?');
        const venta = stmtVenta.get(id);

        if (!venta) {
            return res.status(404).json({ error: 'Venta no encontrada' });
        }

        const stmtDetalle = db.prepare(`
            SELECT 
                dv.id,
                dv.cantidad,
                dv.precio_unitario_historico,
                dv.subtotal,
                pv.presentacion,
                p.nombre_generico
            FROM detalle_ventas dv
            INNER JOIN producto_variantes pv ON dv.producto_variante_id = pv.id
            INNER JOIN productos p ON pv.producto_id = p.id
            WHERE dv.venta_id = ?
        `);

        const detalles = stmtDetalle.all(id);

        res.json({
            ...venta,
            items: detalles
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle de la venta', detalle: error.message });
    }
};

module.exports = {
    registrarVenta,
    getVentas,
    getVentaById
};