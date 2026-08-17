const db = require('../config/database');

// 1. Obtener todas las categorías
const getCategorias = (req, res) => {
    try {
        const stmt = db.prepare('SELECT * FROM categorias ORDER BY nombre ASC');
        const categorias = stmt.all();
        res.json(categorias);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener categorías', detalle: error.message });
    }
};

// 2. Obtener una categoría por ID
const getCategoriaById = (req, res) => {
    try {
        const { id } = req.params;
        const stmt = db.prepare('SELECT * FROM categorias WHERE id = ?');
        const categoria = stmt.get(id);

        if (!categoria) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }

        res.json(categoria);
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar la categoría', detalle: error.message });
    }
};

// 3. Crear una nueva categoría
const createCategoria = (req, res) => {
    try {
        const { nombre, descripcion } = req.body;

        if (!nombre || nombre.trim() === '') {
            return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' });
        }

        const stmt = db.prepare('INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)');
        const info = stmt.run(nombre.trim(), descripcion ? descripcion.trim() : null);

        res.status(201).json({
            message: 'Categoría creada con éxito',
            categoria: {
                id: info.lastInsertRowid,
                nombre: nombre.trim(),
                descripcion: descripcion ? descripcion.trim() : null
            }
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: 'Ya existe una categoría con ese nombre' });
        }
        res.status(500).json({ error: 'Error al crear categoría', detalle: error.message });
    }
};

// 4. Actualizar una categoría existente
const updateCategoria = (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion } = req.body;

        if (!nombre || nombre.trim() === '') {
            return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' });
        }

        const stmt = db.prepare('UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?');
        const info = stmt.run(nombre.trim(), descripcion ? descripcion.trim() : null, id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }

        res.json({ message: 'Categoría actualizada correctamente' });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: 'Ya existe otra categoría con ese nombre' });
        }
        res.status(500).json({ error: 'Error al actualizar categoría', detalle: error.message });
    }
};

// 5. Eliminar una categoría
const deleteCategoria = (req, res) => {
    try {
        const { id } = req.params;
        const stmt = db.prepare('DELETE FROM categorias WHERE id = ?');
        const info = stmt.run(id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }

        res.json({ message: 'Categoría eliminada con éxito' });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            return res.status(400).json({ 
                error: 'No se puede eliminar la categoría porque tiene productos asociados' 
            });
        }
        res.status(500).json({ error: 'Error al eliminar categoría', detalle: error.message });
    }
};

module.exports = {
    getCategorias,
    getCategoriaById,
    createCategoria,
    updateCategoria,
    deleteCategoria
};