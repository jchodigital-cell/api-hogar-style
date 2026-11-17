-- ============================================================================
-- ESQUEMA DE BASE DE DATOS - SISTEMA CONTROL DE INVENTARIOS
-- MISCELÁNEA HOGAR STYLE
-- Importar este archivo en phpMyAdmin o ejecutar en la consola de MySQL de XAMPP
-- ============================================================================

-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS db_hogar_style
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_hogar_style;

-- ----------------------------------------------------------------------------
-- Tabla: usuarios
-- Almacena los datos de autenticación de los usuarios del sistema
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL COMMENT 'Nombre completo del usuario',
  email VARCHAR(150) NOT NULL UNIQUE COMMENT 'Correo electrónico del usuario',
  usuario VARCHAR(50) NOT NULL UNIQUE COMMENT 'Nombre de usuario para iniciar sesión',
  password VARCHAR(255) NOT NULL COMMENT 'Contraseña hasheada con bcrypt',
  rol ENUM('administrador', 'vendedor', 'bodeguero') DEFAULT 'vendedor' COMMENT 'Rol del usuario en el sistema',
  estado ENUM('activo', 'inactivo') DEFAULT 'activo' COMMENT 'Estado de la cuenta',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación del usuario',
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Usuarios del sistema';

-- ----------------------------------------------------------------------------
-- Tabla: productos
-- Catálogo de productos de la miscelánea Hogar Style
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE COMMENT 'Código interno del producto (SKU)',
  nombre VARCHAR(150) NOT NULL COMMENT 'Nombre del producto',
  descripcion TEXT COMMENT 'Descripción detallada del producto',
  categoria VARCHAR(100) COMMENT 'Categoría (ej: limpieza, cocina, higiene, etc.)',
  precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Precio de venta unitario',
  stock_actual INT NOT NULL DEFAULT 0 COMMENT 'Cantidad actual en inventario',
  stock_minimo INT NOT NULL DEFAULT 5 COMMENT 'Stock mínimo para activar alerta',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de registro del producto',
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización',
  estado ENUM('activo', 'inactivo') DEFAULT 'activo' COMMENT 'Estado del producto'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Catálogo de productos';

-- ----------------------------------------------------------------------------
-- Tabla: movimientos_inventario
-- Registra entradas y salidas de productos (kardex simplificado)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL COMMENT 'Referencia al producto',
  tipo ENUM('entrada', 'salida') NOT NULL COMMENT 'Tipo de movimiento',
  cantidad INT NOT NULL COMMENT 'Cantidad movida',
  motivo VARCHAR(200) COMMENT 'Motivo del movimiento (compra, venta, ajuste, etc.)',
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del movimiento',
  usuario_id INT NULL COMMENT 'Usuario que realizó el movimiento',
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Movimientos de inventario (entradas y salidas)';

-- ----------------------------------------------------------------------------
-- Tabla: alertas_inventario
-- Alertas automáticas cuando un producto baja de su stock mínimo
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alertas_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL COMMENT 'Producto con stock bajo',
  tipo VARCHAR(50) DEFAULT 'stock_minimo' COMMENT 'Tipo de alerta',
  mensaje VARCHAR(255) COMMENT 'Mensaje descriptivo de la alerta',
  estado ENUM('activa', 'resuelta') DEFAULT 'activa' COMMENT 'Estado de la alerta',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación de la alerta',
  fecha_resolucion TIMESTAMP NULL COMMENT 'Fecha en que se resolvió la alerta',
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Alertas de inventario (stock mínimo)';

-- ----------------------------------------------------------------------------
-- Índices para optimizar consultas frecuentes
-- ----------------------------------------------------------------------------
CREATE INDEX idx_movimientos_producto ON movimientos_inventario(producto_id);
CREATE INDEX idx_movimientos_fecha ON movimientos_inventario(fecha);
CREATE INDEX idx_alertas_estado ON alertas_inventario(estado);
CREATE INDEX idx_productos_categoria ON productos(categoria);

-- ----------------------------------------------------------------------------
-- DATOS DE EJEMPLO (opcional, para pruebas rápidas en Postman)
-- ----------------------------------------------------------------------------

-- Usuario administrador (contraseña: admin123 -> hasheada con bcrypt)
INSERT INTO usuarios (nombre, email, usuario, password, rol) VALUES
('Administrador Sistema', 'admin@hogarstyle.com', 'admin', '$2a$10$BeW3NqxcLvKYwd9tmcBNZudAZhDqpzLF85gYQRoRxzYcSlbr1xC.u', 'administrador');

-- Usuario vendedor (contraseña: vendedor123 -> hasheada con bcrypt)
INSERT INTO usuarios (nombre, email, usuario, password, rol) VALUES
('Vendedor Tienda', 'vendedor@hogarstyle.com', 'vendedor1', '$2a$10$JixPrXpKQ4aUCw7DOauuGuAxvILia8/cHZd8r9J.49p2gRFgckwo.', 'vendedor');

-- Productos de ejemplo
INSERT INTO productos (codigo, nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo, estado) VALUES
('PROD-001', 'Jabón Líquido 500ml', 'Jabón líquido para lavado de manos', 'Limpieza', 2.50, 12, 5, 'activo'),
('PROD-002', 'Detergente en Polvo 1kg', 'Detergente para ropa', 'Limpieza', 4.80, 3, 5, 'activo'),
('PROD-003', 'Esponja de Cocina', 'Esponja suave para lavar platos', 'Cocina', 1.20, 25, 10, 'activo'),
('PROD-004', 'Papel Higiénico 4 rollos', 'Paquete de papel higiénico', 'Higiene', 3.50, 8, 5, 'activo'),
('PROD-005', 'Shampoo 300ml', 'Shampoo para cabello normal', 'Higiene Personal', 5.00, 2, 5, 'activo');

-- ============================================================================
-- FIN DEL ESQUEMA
-- ============================================================================
