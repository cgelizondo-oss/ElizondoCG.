import React, { useState, useEffect } from 'react';
import { 
  getCategorias, 
  createCategoria, 
  getProductos, 
  createProducto, 
  updateVariante 
} from '../services/api';
import { PackagePlus, FolderPlus, AlertTriangle, ArrowUpRight, Search } from 'lucide-react';

export default function InventarioPage() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');

  // Formularios
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [nombreGenerico, setNombreGenerico] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [presentacion, setPresentacion] = useState('Unidad');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [costo, setCosto] = useState('');
  const [precioVenta, setPrecioVenta] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resCat, resProd] = await Promise.all([getCategorias(), getProductos()]);
      setCategorias(resCat.data);
      setProductos(resProd.data);
      if (resCat.data.length > 0 && !categoriaId) {
        setCategoriaId(resCat.data[0].id);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  // Cargar Reposición de Mercadería (Ingreso Rápido)
  const handleIngresarMercaderia = async (variante_id, stockActual) => {
    const cantidadAgregar = prompt('¿Cuántas unidades ingresaron?');
    if (!cantidadAgregar || isNaN(cantidadAgregar) || parseInt(cantidadAgregar) <= 0) return;

    const nuevoStock = stockActual + parseInt(cantidadAgregar);

    try {
      // Usamos updateVariante para actualizar el stock total
      const prod = productos.find(p => p.variante_id === variante_id);
      await updateVariante(variante_id, {
        costo_unitario: prod.costo_unitario,
        precio_venta: prod.precio_venta,
        stock_actual: nuevoStock
      });
      alert(`¡Stock actualizado! Nuevo total: ${nuevoStock} unidades.`);
      cargarDatos();
    } catch (error) {
      alert('Error al actualizar el stock');
    }
  };

  // Ajuste manual de Precio o Costo
  const handleEditarPrecio = async (prod) => {
    const nuevoCosto = prompt('Nuevo Costo ($):', prod.costo_unitario);
    const nuevoPrecio = prompt('Nuevo Precio de Venta ($):', prod.precio_venta);

    if (nuevoCosto !== null && nuevoPrecio !== null) {
      try {
        await updateVariante(prod.variante_id, {
          costo_unitario: parseFloat(nuevoCosto),
          precio_venta: parseFloat(nuevoPrecio),
          stock_actual: prod.stock_actual
        });
        cargarDatos();
      } catch (error) {
        alert('Error al actualizar los precios');
      }
    }
  };

  // Crear Categoría
  const handleCrearCategoria = async (e) => {
    e.preventDefault();
    if (!nuevaCategoria.trim()) return;
    try {
      await createCategoria({ nombre: nuevaCategoria.trim() });
      setNuevaCategoria('');
      cargarDatos();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al crear la categoría');
    }
  };

  // Crear Producto
  const handleCrearProducto = async (e) => {
    e.preventDefault();
    if (!nombreGenerico || !categoriaId || !codigoBarras || !precioVenta) {
      alert('Completá los campos obligatorios');
      return;
    }

    try {
      await createProducto({
        nombre_generico: nombreGenerico,
        categoria_id: parseInt(categoriaId),
        variantes: [
          {
            presentacion: presentacion || 'Unidad',
            codigo_barras: codigoBarras.trim(),
            costo_unitario: parseFloat(costo) || 0,
            precio_venta: parseFloat(precioVenta),
            stock_actual: parseInt(stock) || 0
          }
        ]
      });

      setNombreGenerico('');
      setCodigoBarras('');
      setCosto('');
      setPrecioVenta('');
      setStock('');
      cargarDatos();
      alert('Producto registrado en el stock');
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar el producto');
    }
  };

  // Filtro de productos
  const productosFiltrados = productos.filter((p) => {
    const coincideNombre = p.nombre_generico.toLowerCase().includes(busqueda.toLowerCase()) ||
                           p.codigo_barras.includes(busqueda);
    const coincideCat = filtroCategoria === '' || p.categoria_id === parseInt(filtroCategoria);
    return coincideNombre && coincideCat;
  });

  const productosStockBajo = productos.filter(p => p.stock_actual <= 5);

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Alerta de Stock Crítico */}
      {productosStockBajo.length > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <AlertTriangle color="#dc2626" size={24} />
          <div>
            <strong style={{ color: '#991b1b' }}>Atención: Tenés {productosStockBajo.length} producto(s) con stock crítico (5 o menos unidades):</strong>
            <p style={{ color: '#7f1d1d', fontSize: '0.9rem' }}>
              {productosStockBajo.map(p => `${p.nombre_generico} (${p.stock_actual} ud.)`).join(', ')}
            </p>
          </div>
        </div>
      )}
mularios de Carga */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        
        {/* Nueva Categoría */}
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FolderPlus size={18} /> Crear Categoría
          </h3>
          <form onSubmit={handleCrearCategoria} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Categoría..."
              value={nuevaCategoria}
              onChange={(e) => setNuevaCategoria(e.target.value)}
              className="modal-input"
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-cobrar" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem', width: 'auto' }}>
              Guardar
            </button>
          </form>
        </div>

        {/* Alta de Producto */}
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PackagePlus size={18} /> Dar de Alta Nuevo Producto
          </h3>
          <form onSubmit={handleCrearProducto} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <input type="text" placeholder="Nombre (ej: Pepitos)" value={nombreGenerico} onChange={(e) => setNombreGenerico(e.target.value)} className="modal-input" />
            <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className="modal-input">
              <option value="">Categoría...</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <input type="text" placeholder="Presentación (ej: 119g)" value={presentacion} onChange={(e) => setPresentacion(e.target.value)} className="modal-input" />
            <input type="text" placeholder="Cód. Barras" value={codigoBarras} onChange={(e) => setCodigoBarras(e.target.value)} className="modal-input" />
            <input type="number" placeholder="Costo ($)" value={costo} onChange={(e) => setCosto(e.target.value)} className="modal-input" />
            <input type="number" placeholder="Precio Venta ($)" value={precioVenta} onChange={(e) => setPrecioVenta(e.target.value)} className="modal-input" />
            <input type="number" placeholder="Stock Inicial" value={stock} onChange={(e) => setStock(e.target.value)} className="modal-input" style={{ gridColumn: 'span 2' }} />
            <button type="submit" className="btn-cobrar" style={{ fontSize: '0.9rem', padding: '0.5rem' }}>
              Guardar en Stock
            </button>
          </form>
        </div>

      </div>

      {/* For
      {/* Tabla y Control de Stock Existente */}
      <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Control y Planilla de Stock</h2>
          
          {/* Buscador y Filtro */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="modal-input"
                style={{ paddingLeft: '2rem' }}
              />
              <Search size={16} style={{ position: 'absolute', left: '8px', top: '10px', color: '#9ca3af' }} />
            </div>

            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              className="modal-input"
            >
              <option value="">Todas las Categorías</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Cód. Barras</th>
              <th>Costo</th>
              <th>Precio Venta</th>
              <th>Stock Actual</th>
              <th>Estado</th>
              <th>Acciones de Stock</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '1.5rem' }}>No se encontraron productos.</td>
              </tr>
            ) : (
              productosFiltrados.map((prod) => (
                <tr key={prod.variante_id}>
                  <td><strong>{prod.nombre_generico}</strong> ({prod.presentacion})</td>
                  <td>{prod.categoria}</td>
                  <td><code>{prod.codigo_barras}</code></td>
                  <td>${prod.costo_unitario.toFixed(2)}</td>
                  <td>${prod.precio_venta.toFixed(2)}</td>
                  <td style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                    {prod.stock_actual}
                  </td>
                  <td>
                    {prod.stock_actual === 0 ? (
                      <span style={{ background: '#fee2e2', color: '#dc2626', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>Sin Stock</span>
                    ) : prod.stock_actual <= 5 ? (
                      <span style={{ background: '#fef3c7', color: '#d97706', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>Stock Bajo</span>
                    ) : (
                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>OK</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleIngresarMercaderia(prod.variante_id, prod.stock_actual)}
                        style={{ padding: '0.3rem 0.6rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.85rem' }}
                      >
                        <ArrowUpRight size={14} /> +Ingreso
                      </button>
                      <button
                        onClick={() => handleEditarPrecio(prod)}
                        style={{ padding: '0.3rem 0.6rem', background: '#f3f4f6', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                        Precios
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}