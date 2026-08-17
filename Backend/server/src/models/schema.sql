-- Activar claves foráneas en SQLite
PRAGMA foreign_keys = ON;

-- 1. Tabla Categorías
CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla Productos (Genéricos)
CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    categoria_id INTEGER NOT NULL,
    nombre_generico TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);

-- 3. Tabla ProductoVariantes (Presentaciones con Código de Barras)
CREATE TABLE IF NOT EXISTS producto_variantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    producto_id INTEGER NOT NULL,
    codigo_barras TEXT NOT NULL UNIQUE,
    presentacion TEXT NOT NULL, -- Ej: "500ml", "1.5L", "250g"
    precio_costo REAL NOT NULL CHECK(precio_costo >= 0),
    precio_venta REAL NOT NULL CHECK(precio_venta >= 0),
    stock_actual INTEGER NOT NULL DEFAULT 0 CHECK(stock_actual >= 0),
    stock_minimo INTEGER NOT NULL DEFAULT 5 CHECK(stock_minimo >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);

-- 4. Tabla Ventas (Cabecera)
CREATE TABLE IF NOT EXISTS ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    total REAL NOT NULL CHECK(total >= 0),
    medio_pago TEXT NOT NULL DEFAULT 'Efectivo' -- 'Efectivo', 'MercadoPago', 'Débito'
);

-- 5. Tabla DetalleVentas (Renglones de la venta)
CREATE TABLE IF NOT EXISTS detalle_ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venta_id INTEGER NOT NULL,
    producto_variante_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL CHECK(cantidad > 0),
    precio_unitario_historico REAL NOT NULL,
    costo_unitario_historico REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_variante_id) REFERENCES producto_variantes(id) ON DELETE RESTRICT
);

-- Índices para optimizar las búsquedas rápidas con escáner
CREATE INDEX IF NOT EXISTS idx_codigo_barras ON producto_variantes(codigo_barras);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha_hora);