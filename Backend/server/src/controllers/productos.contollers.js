const db = require('../config/database');

// 1. Buscar una variante específica por Código de Barras (Lectura de Escáner)
const getByCodigoBarras = (req, res) => {
    try {
        const { codigo } = req.params;

        const stmt = db.prepare(`
            SELECT 
                pv.id AS variante_id,
                pv.codigo_barras,
                pv.presentacion,
                pv.precio_costo,
                pv.precio_venta,
                pv.stock_actual,
                pv.stock_minimo,
                p.id AS producto_id,
                p.nombre_generico,
                c.id AS categoria_id,
                c.nombre AS categoria_nombre
            FROM producto_variantes pv
            INNER JOIN productos p ON pv.producto_id = p.id
            INNER JOIN categorias c ON p.categoria_id = c.id
            WHERE pv.codigo_barras = ?
        `);

        const variante = stmt.get(codigo);

        if (!variante) {
            return res.status(404).json({ error: 'Producto no encontrado con ese código de barras' });
        }

        res.json(variante);
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar producto por código', detalle: error.message });
    }
};

// 2. Listar todos los productos con sus variantes
const getProductos = (req, res) => {
    try {
        const stmtProductos = db.prepare(`
            SELECT p.id, p.nombre_generico, c.id AS categoria_id, c.nombre AS categoria_nombre
            FROM productos p
            INNER JOIN categorias c ON p.categoria_id = c.id
            ORDER BY p.nombre_generico ASC
        `);

        const productos = stmtProductos.all();

        const stmtVariantes = db.prepare('SELECT * FROM producto_variantes WHERE producto_id = ?');

        // Adjuntar variantes a cada producto
        const respuesta = productos.map(prod => ({
            ...prod,
            variantes: stmtVariantes.all(prod.id)
        }));

        res.json(respuesta);
    } catch (error) {
        res.status(500).json({ error: 'Error al listar productos', detalle: error.message });
    }
};

// 3. Crear Producto Genérico con su primera Variante
const createProductoConVariante = (req, res) => {
    const { categoria_id, nombre_generico, codigo_barras, presentacion, precio_costo, precio_venta, stock_actual, stock_minimo } = req.body;

    if (!categoria_id || !nombre_generico || !codigo_barras || !presentacion || precio_venta === undefined) {
        return res.status(400).json({ error: 'Faltan campos obligatorios (categoría, nombre, código, presentación y precio de venta)' });
    }

    // Transacción de SQLite para asegurar que ambas inserciones ocurran juntas
    const crearTransaccion = db.transaction(() => {
        const stmtProducto = db.prepare('INSERT INTO productos (categoria_id, nombre_generico) VALUES (?, ?)');
        const infoProducto = stmtProducto.run(categoria_id, nombre_generico.trim());

        const productoId = infoProducto.lastInsertRowid;

        const stmtVariante = db.prepare(`
            INSERT INTO producto_variantes 
            (producto_id, codigo_barras, presentacion, precio_costo, precio_venta, stock_actual, stock_minimo)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        const infoVariante = stmtVariante.run(
            productoId,
            codigo_barras.trim(),
            presentacion.trim(),
            precio_costo || 0,
            precio_venta,
            stock_actual || 0,
            stock_minimo !== undefined ? stock_minimo : 5
        );

        return { productoId, varianteId: infoVariante.lastInsertRowid };
    });

    try {
        const resultado = crearTransaccion();
        res.status(201).json({
            message: 'Producto y variante creados con éxito',
            data: resultado
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: 'El código de barras ya existe en el sistema' });
        }
        res.status(500).json({ error: 'Error al registrar el producto', detalle: error.message });
    }
};

// 4. Agregar una variante extra a un producto existente (ej: Coca-Cola 1.5L a Coca-Cola ya existente)
const addVariante = (req, res) => {
    try {
        const { producto_id } = req.params;
        const { codigo_barras, presentacion, precio_costo, precio_venta, stock_actual, stock_minimo } = req.body;

        if (!codigo_barras || !presentacion || precio_venta === undefined) {
            return res.status(400).json({ error: 'Faltan campos obligatorios para la variante' });
        }

        const stmt = db.prepare(`
            INSERT INTO producto_variantes 
            (producto_id, codigo_barras, presentacion, precio_costo, precio_venta, stock_actual, stock_minimo)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        const info = stmt.run(
            producto_id,
            codigo_barras.trim(),
            presentacion.trim(),
            precio_costo || 0,
            precio_venta,
            stock_actual || 0,
            stock_minimo !== undefined ? stock_minimo : 5
        );

        res.status(201).json({
            message: 'Variante agregada correctamente',
            variante_id: info.lastInsertRowid
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: 'El código de barras ya existe' });
        }
        res.status(500).json({ error: 'Error al agregar variante', detalle: error.message });
    }
};

// 5. Actualizar precio o stock de una Variante
const updateVariante = (req, res) => {
    try {
        const { id } = req.params;
        const { precio_costo, precio_venta, stock_actual, stock_minimo, presentacion } = req.body;

        const stmt = db.prepare(`
            UPDATE producto_variantes 
            SET presentacion = COALESCE(?, presentacion),
                precio_costo = COALESCE(?, precio_costo),
                precio_venta = COALESCE(?, precio_venta),
                stock_actual = COALESCE(?, stock_actual),
                stock_minimo = COALESCE(?, stock_minimo)
            WHERE id = ?
        `);

        const info = stmt.run(presentacion, precio_costo, precio_venta, stock_actual, stock_minimo, id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Variante no encontrada' });
        }

        res.json({ message: 'Variante actualizada correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar variante', detalle: error.message });
    }
};

module.exports = {
    getByCodigoBarras,
    getProductos,
    createProductoConVariante,
    addVariante,
    updateVariante
};