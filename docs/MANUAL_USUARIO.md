# Manual de Usuario — HOGAR STYLE

**Sistema de Control de Inventarios · Miscelánea Hogar Style**  
Dirigido a administradores, bodegueros y vendedores.

---

## 1. ¿Qué es el sistema?

HOGAR STYLE es una aplicación web para controlar los productos y las existencias de la miscelánea. Permite:

- Consultar el inventario en tiempo real.
- Registrar entradas (compras o reposiciones).
- Registrar salidas (ventas, averías, devoluciones o ajustes).
- Detectar productos con stock bajo.
- Generar reportes de inventario y de productos más vendidos.
- Administrar usuarios y roles.

La aplicación funciona en el navegador; no requiere instalar nada en el equipo del usuario.

---

## 2. Requisitos para usarla

- Un navegador actualizado (Chrome, Edge, Firefox o Safari).
- Conexión a Internet o a la red donde esté publicado el sistema.
- Usuario y contraseña asignados por el administrador.
- La URL de acceso entregada por el administrador.

---

## 3. Roles y permisos

| Rol | Para qué sirve |
|---|---|
| **Administrador** | Control total: productos, inventario, alertas, reportes, categorías y usuarios. |
| **Bodeguero** | Gestiona productos, entradas, salidas, alertas y reportes. |
| **Vendedor** | Consulta productos e inventario, registra salidas y revisa reportes. |

Si intentas entrar a una sección sin permisos, verás una pantalla de **Acceso denegado (403)**.

---

## 4. Inicio de sesión

1. Abre la URL del sistema.
2. Escribe tu **usuario** y **contraseña**.
3. Pulsa **Iniciar sesión**.

Consejos:

- Verifica mayúsculas y minúsculas.
- No compartas tu contraseña.
- Si tu cuenta está inactiva, el sistema mostrará un mensaje; contacta al administrador.
- Si olvidaste tu contraseña, solicita al administrador que la restablezca.

Para cerrar sesión: usa el botón **Cerrar sesión** en la barra superior o en **Configuración**.

---

## 5. Pantalla principal (Dashboard)

Al ingresar verás un resumen general:

- **Indicadores:** total de productos, unidades, valor del inventario, alertas activas y movimientos.
- **Distribución por categoría:** gráfica de participación.
- **Productos más vendidos:** ranking del periodo.
- **Movimientos recientes:** últimas entradas y salidas.
- **Alertas:** productos que requieren reposición.

Los datos se actualizan al entrar al dashboard y al refrescar.

---

## 6. Productos

Ruta: **Productos**.

### Consultar

- Usa el buscador por nombre, código o categoría.
- Filtra por categoría o estado.
- Ordena por nombre, precio o stock.
- Cambia de página si hay muchos registros.

### Crear un producto

1. Pulsa **Nuevo producto**.
2. Completa:
   - **Código (SKU):** identificador único. Ejemplo: `LIM-001`.
   - **Nombre:** mínimo 3 caracteres.
   - **Categoría.**
   - **Descripción** (opcional).
   - **Precio unitario:** mayor que cero.
   - **Stock actual:** entero ≥ 0.
   - **Stock mínimo:** entero ≥ 0.
3. Pulsa **Guardar**.

Reglas importantes:

- El código no puede repetirse. Si ocurre, el sistema mostrará un conflicto.
- Si el stock inicial es igual o menor al mínimo, se generará una alerta automáticamente.

### Editar

1. Pulsa el botón de edición del producto.
2. Modifica los campos.
3. Guarda.

> Si cambias el **stock actual** manualmente, el sistema registra un movimiento de **ajuste** en el historial para dejar trazabilidad.

### Desactivar

- Un administrador puede **desactivar** un producto.
- No se borra físicamente: deja de aparecer en el catálogo activo, pero conserva su historial.
- Para volver a usarlo, edítalo y cambia su estado a activo.

### Exportar

- Pulsa **Exportar CSV** para descargar la lista filtrada.

---

## 7. Categorías

Ruta: **Categorías**.

Las categorías se obtienen de los productos registrados.

- **Renombrar:** cambia el nombre en todos los productos que la usan.
- **Eliminar:** quita la categoría de los productos asociados; no elimina los productos.

> Solo el administrador puede renombrar o eliminar categorías.

---

## 8. Inventario

Ruta: **Existencias**.

Muestra:

- Producto, categoría, stock actual, stock mínimo y estado.
- Indicadores visuales de stock bajo.
- Historial de movimientos (kardex) con fecha, tipo, cantidad, motivo y usuario.

### Entradas

Ruta: **Inventario → Entradas** (administrador y bodeguero).

1. Selecciona el producto.
2. Escribe la cantidad (entero mayor que cero).
3. Selecciona o escribe el motivo (compra, reposición, devolución, ajuste, traslado).
4. Confirma.

Resultado:

- El stock aumenta.
- Se registra el movimiento.
- Si el stock supera el mínimo, las alertas activas se resuelven.

### Salidas

Ruta: **Inventario → Salidas** (administrador, bodeguero y vendedor).

1. Selecciona el producto.
2. Escribe la cantidad.
3. Indica el motivo (venta, avería, devolución al proveedor, consumo interno, ajuste).
4. Confirma.

Reglas:

- No se puede sacar más cantidad que el stock disponible.
- Si el stock resultante queda en o por debajo del mínimo, se crea una alerta.
- Cada movimiento queda asociado a tu usuario.

---

## 9. Alertas

Ruta: **Alertas**.

El sistema crea una alerta cuando `stock actual <= stock mínimo`.

### Ver alertas

- **Activas:** requieren reposición.
- **Historial:** alertas ya resueltas.

### Configurar el mínimo

1. Elige el producto.
2. Define el nuevo stock mínimo.
3. Guarda.

La alerta se recalcula automáticamente.

### Resolver manualmente

- Puedes resolver una alerta cuando ya hiciste la reposición.
- Si el stock sigue bajo, la alerta puede volver a generarse al sincronizar.

> Recomendación: en lugar de resolver manualmente, registra la entrada de inventario; así el stock y la alerta quedan consistentes.

---

## 10. Reportes

Ruta: **Reportes**.

### Inventario

- Lista de productos con existencias, mínimo, estado y valor.
- Exportable a CSV e imprimible.

### Más vendidos

- Ranking por unidades salidas en un periodo (7, 30, 90 días o personalizado).
- Exportable e imprimible.

Consejos:

- Usa **Imprimir** para guardar en PDF desde el navegador.
- Verifica el periodo antes de compartir el reporte.

---

## 11. Usuarios (solo administrador)

Ruta: **Usuarios**.

### Crear usuario

1. Pulsa **Nuevo usuario**.
2. Completa nombre, correo, usuario, contraseña y rol.
3. Guarda.

Reglas:

- El correo y el usuario deben ser únicos.
- La contraseña debe tener al menos 6 caracteres.
- Roles disponibles: administrador, bodeguero, vendedor.

### Editar

- Puedes cambiar nombre, correo, rol y contraseña.
- Deja la contraseña vacía para conservarla.

### Desactivar

- Un usuario inactivo no puede iniciar sesión.
- Si tenía una sesión abierta, el sistema la invalidará en la siguiente petición.
- Evita desactivar tu propia cuenta o quedarte sin administradores.

---

## 12. Configuración

Ruta: **Configuración**.

- **Estado del sistema:** comprueba API y base de datos con **Probar conexión**.
- **Sesión actual:** nombre, usuario, rol, identificador y expiración del token.
- **Preferencias:** modo compacto y notificaciones de stock (se guardan en el navegador).
- **Cerrar sesión.**

Si la conexión falla:

- Verifica tu red.
- Confirma con el administrador que el servicio esté activo.
- Revisa la URL de la API mostrada en la tarjeta de información.

---

## 13. Preguntas frecuentes

**¿Por qué no veo un producto?**  
Puede estar inactivo, filtrado o en otra página. Limpia filtros y revisa el estado.

**¿Por qué no puedo registrar una salida?**  
No hay stock suficiente o tu rol no lo permite.

**¿Por qué se creó una alerta si acabo de reponer?**  
La alerta se genera si el stock quedó en o por debajo del mínimo. Verifica la cantidad y el umbral.

**¿Puedo recuperar un producto desactivado?**  
Sí, un administrador puede editarlo y activarlo de nuevo.

**¿Los cambios se guardan automáticamente?**  
No. Debes pulsar el botón de guardar/confirmar en cada formulario.

**¿Por qué se cerró mi sesión?**  
El token expiró, tu usuario fue desactivado o cambió tu contraseña. Inicia sesión nuevamente.

**¿Qué hago si aparece “Acceso denegado”?**  
Tu rol no tiene permiso para esa sección. Solicita acceso al administrador.

**¿Cómo obtengo un reporte en PDF?**  
Abre el reporte, pulsa Imprimir y elige “Guardar como PDF”.

---

## 14. Buenas prácticas

- Registra las salidas en el momento de la venta.
- Revisa las alertas al inicio y al final de la jornada.
- No compartas cuentas; cada movimiento queda asociado a un usuario.
- Mantén actualizados los stock mínimos según la rotación real.
- Desactiva usuarios que ya no trabajan en la empresa.
- Exporta un respaldo antes de cambios masivos.
- Usa contraseñas largas y diferentes de las de otros servicios.

---

## 15. Soporte

Antes de contactar al soporte, ten a mano:

- Usuario y rol.
- Módulo y acción realizada.
- Mensaje de error exacto.
- Fecha y hora del incidente.
- Captura de pantalla, si es posible.

El administrador podrá revisar el estado del servicio en **Configuración** o en `/health`.
