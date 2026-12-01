-- ============================================================================
-- ESQUEMA DE BASE DE DATOS - SISTEMA CONTROL DE INVENTARIOS
-- MISCELÁNEA HOGAR STYLE
-- Motor: MySQL 8.x / MariaDB 10.4+ (compatible con servicios gestionados)
--
-- IMPORTANTE:
--   - Este script NO crea la base de datos ni la selecciona. Importa las
--     tablas en la base de datos que ya exista (local o en la nube).
--   - Para XAMPP local puedes ejecutar primero database/create_database.sql.
--   - Los datos de demostración están en database/seed_demo.sql y NO deben
--     importarse en producción.
--   - El script es idempotente: puede ejecutarse varias veces sin perder datos.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabla: usuarios
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL COMMENT 'Nombre completo del usuario',
  email VARCHAR(150) NOT NULL COMMENT 'Correo electrónico del usuario',
  usuario VARCHAR(50) NOT NULL COMMENT 'Nombre de usuario para iniciar sesión',
  password VARCHAR(255) NOT NULL COMMENT 'Contraseña hasheada con bcrypt',
  rol ENUM('administrador', 'vendedor', 'bodeguero') NOT NULL DEFAULT 'vendedor' COMMENT 'Rol del usuario',
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo' COMMENT 'Estado de la cuenta',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_usuarios_email (email),
  UNIQUE KEY uq_usuarios_usuario (usuario),
  KEY idx_usuarios_rol_estado (rol, estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Usuarios del sistema';

-- ----------------------------------------------------------------------------
-- Tabla: productos
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NULL COMMENT 'Código interno del producto (SKU)',
  nombre VARCHAR(150) NOT NULL COMMENT 'Nombre del producto',
  descripcion TEXT NULL COMMENT 'Descripción detallada',
  categoria VARCHAR(100) NULL COMMENT 'Categoría (texto, sin tabla independiente)',
  precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Precio de venta unitario',
  stock_actual INT NOT NULL DEFAULT 0 COMMENT 'Cantidad actual en inventario',
  stock_minimo INT NOT NULL DEFAULT 5 COMMENT 'Stock mínimo para activar alerta',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo' COMMENT 'Estado del producto',
  UNIQUE KEY uq_productos_codigo (codigo),
  KEY idx_productos_categoria (categoria),
  KEY idx_productos_estado (estado),
  KEY idx_productos_stock (stock_actual, stock_minimo),
  CONSTRAINT chk_productos_precio CHECK (precio_unitario >= 0),
  CONSTRAINT chk_productos_stock_actual CHECK (stock_actual >= 0),
  CONSTRAINT chk_productos_stock_minimo CHECK (stock_minimo >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de productos';

-- ----------------------------------------------------------------------------
-- Tabla: movimientos_inventario (kardex)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL COMMENT 'Producto afectado',
  tipo ENUM('entrada', 'salida') NOT NULL COMMENT 'Tipo de movimiento',
  cantidad INT NOT NULL COMMENT 'Cantidad movida',
  motivo VARCHAR(200) NULL COMMENT 'Motivo (compra, venta, ajuste, etc.)',
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del movimiento',
  usuario_id INT NULL COMMENT 'Usuario que realizó el movimiento',
  KEY idx_movimientos_producto (producto_id),
  KEY idx_movimientos_fecha (fecha),
  KEY idx_movimientos_tipo_fecha (tipo, fecha),
  KEY idx_movimientos_usuario (usuario_id),
  CONSTRAINT fk_movimientos_producto FOREIGN KEY (producto_id)
    REFERENCES productos(id) ON DELETE CASCADE,
  CONSTRAINT fk_movimientos_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE SET NULL,
  CONSTRAINT chk_movimientos_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Movimientos de inventario (entradas y salidas)';

-- ----------------------------------------------------------------------------
-- Tabla: alertas_inventario
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alertas_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL COMMENT 'Producto con stock bajo',
  tipo VARCHAR(50) NOT NULL DEFAULT 'stock_minimo' COMMENT 'Tipo de alerta',
  mensaje VARCHAR(255) NULL COMMENT 'Mensaje descriptivo',
  estado ENUM('activa', 'resuelta') NOT NULL DEFAULT 'activa' COMMENT 'Estado de la alerta',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_resolucion TIMESTAMP NULL DEFAULT NULL,
  KEY idx_alertas_estado (estado),
  KEY idx_alertas_producto_estado (producto_id, estado),
  CONSTRAINT fk_alertas_producto FOREIGN KEY (producto_id)
    REFERENCES productos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Alertas de inventario (stock mínimo)';

-- ============================================================================
-- FIN DEL ESQUEMA
-- ============================================================================
