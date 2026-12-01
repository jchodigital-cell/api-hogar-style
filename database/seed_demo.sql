-- ============================================================================
-- DATOS DE DEMOSTRACIÓN - SOLO PARA DESARROLLO / PRUEBAS
-- NO importar este archivo en producción.
--
-- Usuarios de demostración:
--   admin      / admin123      (administrador)
--   vendedor1  / vendedor123   (vendedor)
--
-- Los hashes fueron generados con bcrypt (10 rondas).
-- ============================================================================

INSERT IGNORE INTO usuarios (nombre, email, usuario, password, rol, estado) VALUES
('Administrador Sistema', 'admin@hogarstyle.com', 'admin',
 '$2a$10$BeW3NqxcLvKYwd9tmcBNZudAZhDqpzLF85gYQRoRxzYcSlbr1xC.u', 'administrador', 'activo'),
('Vendedor Tienda', 'vendedor@hogarstyle.com', 'vendedor1',
 '$2a$10$JixPrXpKQ4aUCw7DOauuGuAxvILia8/cHZd8r9J.49p2gRFgckwo.', 'vendedor', 'activo');

INSERT IGNORE INTO productos (codigo, nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo, estado) VALUES
('PROD-001', 'Jabón Líquido 500ml', 'Jabón líquido para lavado de manos', 'Limpieza', 2.50, 12, 5, 'activo'),
('PROD-002', 'Detergente en Polvo 1kg', 'Detergente para ropa', 'Limpieza', 4.80, 3, 5, 'activo'),
('PROD-003', 'Esponja de Cocina', 'Esponja suave para lavar platos', 'Cocina', 1.20, 25, 10, 'activo'),
('PROD-004', 'Papel Higiénico 4 rollos', 'Paquete de papel higiénico', 'Higiene', 3.50, 8, 5, 'activo'),
('PROD-005', 'Shampoo 300ml', 'Shampoo para cabello normal', 'Higiene Personal', 5.00, 2, 5, 'activo');

-- ============================================================================
-- FIN DE LOS DATOS DE DEMOSTRACIÓN
-- ============================================================================
