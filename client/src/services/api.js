import axios from 'axios';

// Instancia global de Axios apuntando al servidor Express local
const api = axios.create({
  baseURL: 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- SERVICIOS DE CATEGORÍAS ---
export const getCategorias = () => api.get('/categorias');
export const createCategoria = (data) => api.post('/categorias', data);

// --- SERVICIOS DE PRODUCTOS Y ESCÁNER ---
export const getProductos = () => api.get('/productos');
export const getProductoPorCodigo = (codigo) => api.get(`/productos/escaneo/${codigo}`);
export const createProducto = (data) => api.post('/productos', data);
export const updateVariante = (id, data) => api.put(`/productos/variantes/${id}`, data);

// --- SERVICIOS DE VENTAS ---
export const registrarVenta = (data) => api.post('/ventas', data);
export const getVentas = () => api.get('/ventas');

// --- SERVICIOS DE REPORTES ---
export const getReporteMensual = (mes, anio) => 
  api.get(`/reportes/mensual-categorias?mes=${mes}&anio=${anio}`);

export default api;

// --- CONTROL Y AJUSTES DE STOCK ---
export const ingresarStock = (varianteId, cantidad) => 
  api.post(`/productos/variantes/${varianteId}/ingreso`, { cantidad });

export const getAlertasStockBajo = (limite = 5) => 
  api.get(`/productos/stock-bajo?limite=${limite}`);