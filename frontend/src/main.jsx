/**
 * src/main.jsx
 *
 * Punto de entrada del Front-End. Monta React en el elemento #root y carga la
 * hoja de estilos global del sistema de diseño.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
