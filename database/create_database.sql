-- ============================================================================
-- CREACIÓN DE LA BASE DE DATOS LOCAL (XAMPP / phpMyAdmin)
-- Ejecutar este archivo ANTES de database/schema.sql.
-- En un proveedor en la nube normalmente la base de datos ya viene creada;
-- en ese caso NO ejecutes este archivo.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS db_hogar_style
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_hogar_style;
