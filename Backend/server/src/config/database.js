const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ruta donde se guardará la base de datos local
const dbPath = path.join(__dirname, '../../database/kiosko.sqlite');

// Asegurar que el directorio /database exista
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Inicializar conexión
const db = new Database(dbPath, { verbose: console.log });

// Habilitar Foreign Keys
db.pragma('foreign_keys = ON');

// Cargar y ejecutar el schema.sql
const schemaPath = path.join(__dirname, '../models/schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf8');
db.exec(schemaSql);

console.log('Base de datos SQLite conectada e inicializada correctamente.');

module.exports = db;