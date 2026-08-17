import React, { useState, useRef, useEffect } from 'react';
import { getProductoPorCodigo, registrarVenta } from '../services/api';
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';

export default function VentasPage() {
  const [codigoInput, setCodigoInput] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [mensajeError, setMensajeError] = useState('');
  const [mostrarModalCobro, setMostrarModalCobro] = useState(false);
  const [montoAbonado, setMontoAbonado] = useState('');
  const [medioPago, setMedioPago] = useState('Efectivo');

  const inputRef = useRef(null);

  // Mantener el foco automáticamente en el input para el escáner
  useEffect(() => {
    inputRef.current?.focus();
  }, [carrito]);

  // Manejar lectura del escáner (cuando presiona Enter)
  const handleScan = async (e) => {
    if (e.key === 'Enter' && codigoInput.trim() !== '') {
      e.preventDefault();
      setMensajeError('');

      try {
        const response = await getProductoPorCodigo(codigoInput.trim());
        const prod = response.data;

        // Agregar al carrito o incrementar cantidad
        setCarrito((prevCarrito) => {
          const existe = prevCarrito.find((item) => item.variante_id === prod.variante_id);

          if (existe) {
            return prevCarrito.map((item) =>
              item.variante_id === prod.variante_id
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
            );
          }

          return [
            ...prevCarrito,
            {
              variante_id: prod.variante_id,
              nombre: `${prod.nombre_generico} (${prod.presentacion})`,
              precio_venta: prod.precio_venta,
              cantidad: 1,
              stock_actual: prod.stock_actual,
            },
          ];
        });

        setCodigoInput('');
      } catch (err) {
        setMensajeError(err.response?.data?.error || 'Producto no encontrado');
        setCodigoInput('');
      }
    }
  };

  // Modificar cantidad manualmente
  const cambiarCantidad = (variante_id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.variante_id === variante_id) {
            const nuevaCant = item.cantidad + delta;
            return nuevaCant > 0 ? { ...item, cantidad: nuevaCant } : item;
          }
          return item;
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  // Eliminar ítem del carrito
  const eliminarItem = (variante_id) => {
    setCarrito((prev) => prev.filter((item) => item.variante_id !== variante_id));
  };

  // Cálculos
  const total = carrito.reduce((acc, item) => acc + item.precio_venta * item.cantidad, 0);
  const vuelto = montoAbonado ? Math.max(0, parseFloat(montoAbonado) - total) : 0;

  // Finalizar Cobro en la API
  const handleConfirmarVenta = async () => {
    try {
      const itemsPayload = carrito.map((item) => ({
        producto_variante_id: item.variante_id,
        cantidad: item.cantidad,
      }));

      await registrarVenta({
        medio_pago: medioPago,
        items: itemsPayload,
      });

      alert('¡Venta realizada con éxito!');
      setCarrito([]);
      setMostrarModalCobro(false);
      setMontoAbonado('');
    } catch (err) {
      alert(err.response?.data?.error || 'Error al procesar la venta');
    }
  };

  return (
    <div className="pos-container">
      {/* Panel Izquierdo: Lector y Lista de Productos */}
      <div className="pos-left">
        <div className="scanner-box">
          <h2>Lectura de Código de Barras</h2>
          <input
            ref={inputRef}
            type="text"
            className="scanner-input"
            placeholder="Escanee un producto..."
            value={codigoInput}
            onChange={(e) => setCodigoInput(e.target.value)}
            onKeyDown={handleScan}
          />
          {mensajeError && <p style={{ color: 'red', marginTop: '0.5rem' }}>{mensajeError}</p>}
        </div>

        <div className="cart-table-container">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio</th>
                <th>Cant.</th>
                <th>Subtotal</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {carrito.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                    <ShoppingCart size={48} style={{ marginBottom: '0.5rem' }} />
                    <p>El carrito está vacío. Escanee un producto para comenzar.</p>
                  </td>
                </tr>
              ) : (
                carrito.map((item) => (
                  <tr key={item.variante_id}>
                    <td>{item.nombre}</td>
                    <td>${item.precio_venta.toFixed(2)}</td>
                    <td>
                      <button onClick={() => cambiarCantidad(item.variante_id, -1)}><Minus size={14} /></button>
                      <span style={{ margin: '0 0.5rem', fontWeight: 'bold' }}>{item.cantidad}</span>
                      <button onClick={() => cambiarCantidad(item.variante_id, 1)}><Plus size={14} /></button>
                    </td>
                    <td>${(item.precio_venta * item.cantidad).toFixed(2)}</td>
                    <td>
                      <button onClick={() => eliminarItem(item.variante_id)} style={{ color: 'red' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panel Derecho: Resumen del Cobro */}
      <div className="pos-right">
        <div>
          <h2>Resumen de Venta</h2>
          <p style={{ color: '#6b7280' }}>{carrito.reduce((acc, i) => acc + i.cantidad, 0)} artículos en total</p>
        </div>

        <div className="total-box">
          <span>TOTAL A PAGAR</span>
          <div className="total-price">${total.toFixed(2)}</div>
        </div>

        <button
          className="btn-cobrar"
          disabled={carrito.length === 0}
          onClick={() => setMostrarModalCobro(true)}
        >
          COBRAR (F2)
        </button>
      </div>

      {/* Modal de Cobro y Vuelto */}
      {mostrarModalCobro && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Finalizar Venta</h2>
            <p><strong>Total: ${total.toFixed(2)}</strong></p>

            <label>Medio de Pago:</label>
            <select
              value={medioPago}
              onChange={(e) => setMedioPago(e.target.value)}
              className="modal-input"
            >
              <option value="Efectivo">Efectivo</option>
              <option value="MercadoPago">MercadoPago</option>
              <option value="Débito">Débito</option>
            </select>

            {medioPago === 'Efectivo' && (
              <>
                <label>Paga con ($):</label>
                <input
                  type="number"
                  className="modal-input"
                  placeholder="Ingrese el dinero entregado"
                  value={montoAbonado}
                  onChange={(e) => setMontoAbonado(e.target.value)}
                />

                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#16a34a' }}>
                  Vuelto: ${vuelto.toFixed(2)}
                </p>
              </>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button
                className="btn-cobrar"
                onClick={handleConfirmarVenta}
                disabled={medioPago === 'Efectivo' && parseFloat(montoAbonado || 0) < total}
              >
                Confirmar
              </button>
              <button
                onClick={() => setMostrarModalCobro(false)}
                style={{ padding: '0.5rem 1rem', background: '#e5e7eb', border: 'none', borderRadius: '6px' }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}