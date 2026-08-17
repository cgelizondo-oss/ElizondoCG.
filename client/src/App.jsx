import React, { useState } from 'react';
import VentasPage from './pages/VentasPage';
import InventarioPage from './pages/InventarioPage';
import { ShoppingCart, Package } from 'lucide-react';
import './App.css';

function App() {
  const [pestana, setPestana] = useState('ventas');

  return (
    <div>
      {/* Barra de Navegación Superior */}
      <nav style={{ 
        background: '#1f2937', 
        color: '#fff', 
        padding: '0.75rem 1.5rem', 
        display: 'flex', 
        gap: '1rem',
        alignItems: 'center' 
      }}>
        <h2 style={{ fontSize: '1.25rem', marginRight: 'auto' }}>Kiosko POS</h2>
        
        <button
          onClick={() => setPestana('ventas')}
          style={{
            background: pestana === 'ventas' ? '#3b82f6' : 'transparent',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <ShoppingCart size={18} /> Punto de Venta
        </button>

        <button
          onClick={() => setPestana('inventario')}
          style={{
            background: pestana === 'inventario' ? '#3b82f6' : 'transparent',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <Package size={18} /> Control de Stock / Inventario
        </button>
      </nav>

      {/* Renderizado dinámico */}
      {pestana === 'ventas' && <VentasPage />}
      {pestana === 'inventario' && <InventarioPage />}
    </div>
  );
}

export default App;