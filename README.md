# 🏪 Sistema de Control de Inventarios — API REST + Front-End React
## Miscelánea Hogar Style

Sistema completo para el proyecto formativo de **Miscelánea Hogar Style**: una **API REST** desarrollada en **Node.js** con **Express.js** y **MySQL** (XAMPP), y un **Front-End en React JS** (Vite + React Router + Axios) que consume esa API.

> **Evidencias SENA:**
> - Construcción de API o endpoint.
> - **GA7-220501096-AA4-EV03** — Construcción del Front-End con React JS.

---

## 📋 Tabla de Contenidos

1. [Descripción del proyecto](#descripción)
2. [Funcionalidades incluidas](#funcionalidades-incluidas)
3. [Front-End React JS](#front-end-react-js)
4. [Requisitos previos](#requisitos-previos)
5. [Instalación y configuración](#instalación-y-configuración)
6. [Base de datos MySQL (XAMPP)](#base-de-datos-mysql-xampp)
7. [Variables de entorno](#variables-de-entorno)
8. [Endpoints de la API](#endpoints-de-la-api)
9. [Colección de Postman](#colección-de-postman)
10. [Estructura del proyecto](#estructura-del-proyecto)
11. [Documentación y capturas](#documentación-y-capturas)
12. [Control de versiones (GitHub)](#control-de-versiones-github)
13. [Autor y licencia](#autor-y-licencia)

---

## 📖 Descripción

Esta API implementa los servicios necesarios para el **Sistema de Control de Inventarios de Miscelánea Hogar Style**, basado en el mapa mental del proyecto. Incluye:

- **Autenticación:** registro e inicio de sesión de usuarios.
- **Gestión de productos:** registrar, actualizar, eliminar y listar productos.
- **Gestión de inventario:** registrar entradas y salidas, consultar inventario actual.
- **Alertas y reportes:** configurar alerta de stock mínimo, ver alertas activas, generar reportes de inventario y de productos más vendidos.

---

## ✨ Funcionalidades incluidas

| Módulo | Servicio | Endpoint | Método |
|--------|----------|----------|--------|
| **Autenticación** | Registro de usuario | `/api/auth/register` | POST |
| **Autenticación** | Inicio de sesión | `/api/auth/login` | POST |
| **Gestión de Productos** | Registrar producto | `/api/productos` | POST |
| **Gestión de Productos** | Actualizar producto | `/api/productos/:id` | PUT |
| **Gestión de Productos** | Eliminar producto | `/api/productos/:id` | DELETE |
| **Gestión de Productos** | Listar productos | `/api/productos` | GET |
| **Gestión de Inventario** | Registrar entrada | `/api/inventario/entrada` | POST |
| **Gestión de Inventario** | Registrar salida | `/api/inventario/salida` | POST |
| **Gestión de Inventario** | Consultar inventario actual | `/api/inventario/actual` | GET |
| **Alertas y Reportes** | Configurar alerta stock mínimo | `/api/alertas/configurar` | POST |
| **Alertas y Reportes** | Ver alertas activas | `/api/alertas/activas` | GET |
| **Alertas y Reportes** | Reporte de inventario | `/api/reportes/inventario` | GET |
| **Alertas y Reportes** | Reporte productos más vendidos | `/api/reportes/mas-vendidos` | GET |
| **Alertas y Reportes** | Resolver alerta manualmente | `/api/alertas/:id/resolver` | PUT |
| **Categorías** | Listar categorías (derivadas) | `/api/categorias` | GET |
| **Categorías** | Renombrar categoría | `/api/categorias/:nombre` | PUT |
| **Categorías** | Eliminar categoría | `/api/categorias/:nombre` | DELETE |
| **Inventario** | Historial de movimientos | `/api/inventario/movimientos` | GET |
| **Usuarios** | Listar / crear / actualizar / eliminar | `/api/usuarios` | GET, POST, PUT, DELETE |
| **Sistema** | Verificación de API y MySQL | `/api/health` | GET |

> 🔐 Las rutas protegidas requieren un **token JWT** obtenido tras iniciar sesión correctamente. Se envía en el encabezado `Authorization: Bearer <token>`. Las operaciones administrativas de usuarios y categorías exigen el rol **administrador**; las escrituras de productos e inventario se validan con `middleware/roleMiddleware.js` según la matriz de roles.

---

## 🖥️ Front-End React JS

La carpeta [`frontend/`](frontend/) contiene el cliente web de la evidencia **GA7-220501096-AA4-EV03**, construido con **React JS 18 + Vite + React Router 6 + Axios**. Consume exclusivamente la API REST de este repositorio; no reemplaza el backend ni contiene credenciales de MySQL.

### Módulos implementados

| Módulo | Ruta | Funcionalidad |
|---|---|---|
| Login | `/login` | Autenticación JWT con accesos de demostración |
| Dashboard | `/dashboard` | Indicadores, distribución por categoría, alertas, movimientos y más vendidos |
| Productos | `/productos` | CRUD, búsqueda, filtros, orden, paginación y CSV |
| Categorías | `/categorias` | Categorías derivadas de productos: renombrar y eliminar |
| Existencias | `/inventario` | Stock actual e historial de movimientos |
| Entradas / Salidas | `/inventario/entradas`, `/inventario/salidas` | Movimientos con validación y confirmación |
| Alertas | `/alertas` | Productos bajo mínimo, alertas activas y umbrales |
| Reportes | `/reportes` | Inventario y más vendidos, CSV e impresión |
| Usuarios | `/usuarios` | Administración de cuentas y roles (solo administrador) |
| Configuración | `/configuracion` | Estado de API/MySQL, sesión y preferencias |

Incluye rutas protegidas por sesión y por rol, páginas 403/404, diseño responsivo, notificaciones, validaciones y estilos de impresión. La matriz de permisos está en `frontend/src/config/permissions.js` y se refuerza en el backend con `middleware/roleMiddleware.js`.

### Inicio rápido del Front-End

Con el backend y MySQL en ejecución:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Abrir **http://localhost:5173** e ingresar con:

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | administrador |
| `vendedor1` | `vendedor123` | vendedor |

Para producción:

```bash
npm run build
npm run preview
```

Documentación detallada: [`frontend/README.md`](frontend/README.md).

### Identidad visual

| Color | Código | Uso |
|---|---|---|
| Azul corporativo | `#2C3E50` | Sidebar, topbar y títulos |
| Blanco | `#FFFFFF` | Superficies y tarjetas |
| Verde | `#27AE60` | Acciones afirmativas y stock disponible |
| Rojo | `#E74C3C` | Errores, stock bajo y eliminación |
| Gris | `#7F8C8D` | Texto secundario y metadatos |

---

## ⚙️ Requisitos previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) (v18 o superior)
- [npm](https://www.npmjs.com/) (viene con Node.js)
- [XAMPP](https://www.apachefriends.org/) con **MySQL** iniciado
- [Postman](https://www.postman.com/) para probar los endpoints
- [Git](https://git-scm.com/) para control de versiones

---

## 🚀 Instalación y configuración

### 1. Clonar o crear el proyecto

Si usas GitHub, clona el repositorio. Si no, copia los archivos en la carpeta:

```
C:\Users\jchod\OneDrive\Desktop\Web_API_Hogar_Style
```

### 2. Instalar dependencias

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
```

Esto instalará: `express`, `mysql2`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `cors`, `joi` y `nodemon` (dev).

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y crea tu `.env`:

```bash
copy .env.example .env
```

Edita el archivo `.env` con tus credenciales de XAMPP:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_hogar_style
JWT_SECRET=hogar_style_secreto_2024
JWT_EXPIRES_IN=24h
```

> ⚠️ En XAMPP, por defecto `DB_USER=root` y `DB_PASSWORD` está vacío.

---

## 🗄️ Base de datos MySQL (XAMPP)

### Paso 1: Iniciar XAMPP

Abre el panel de control de XAMPP e inicia:
- **Apache**
- **MySQL**

### Paso 2: Importar el esquema

1. Abre tu navegador y ve a: `http://localhost/phpmyadmin`
2. Crea una nueva base de datos llamada `db_hogar_style`
3. Importa el archivo: `database/schema.sql`

El esquema crea las siguientes tablas:

| Tabla | Descripción |
|-------|-------------|
| `usuarios` | Usuarios del sistema (autenticación) |
| `productos` | Catálogo de productos de la miscelánea |
| `movimientos_inventario` | Entradas y salidas de productos (kardex) |
| `alertas_inventario` | Alertas de stock mínimo activas/resueltas |

El esquema incluye **datos de ejemplo** para probar rápidamente:

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| `admin` | `admin123` | administrador |
| `vendedor1` | `vendedor123` | vendedor |

### Paso 3: Ejecutar el servidor

```bash
# Modo producción
npm start

# Modo desarrollo (con nodemon, reinicia automáticamente)
npm run dev
```

Verás en consola:

```
================================================
🚀 Servidor API Hogar Style en ejecución
   Local:   http://localhost:3000
   Entorno: development
   Base de datos: localhost:3306/db_hogar_style
================================================
[DB] ✅ Conexión exitosa a MySQL (XAMPP)
```

---

## 🔑 Endpoints de la API

Base URL: `http://localhost:3000`

### 1. Autenticación

#### Registro de usuario
```http
POST /api/auth/register
Content-Type: application/json

{
  "nombre": "Juan Pérez",
  "email": "juan@email.com",
  "usuario": "juanp",
  "password": "123456",
  "rol": "vendedor"
}
```
**Respuesta exitosa:** `201 Created` - Usuario registrado satisfactoriamente.

#### Inicio de sesión
```http
POST /api/auth/login
Content-Type: application/json

{
  "usuario": "admin",
  "password": "admin123"
}
```

**Respuesta si autenticación correcta:**
```json
{
  "error": false,
  "mensaje": "Autenticación satisfactoria.",
  "datos": {
    "id": 1,
    "nombre": "Administrador Sistema",
    "usuario": "admin",
    "rol": "administrador",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expira_en": "24h"
  }
}
```

**Respuesta si error en autenticación:**
```json
{
  "error": true,
  "mensaje": "Error en la autenticación: usuario o contraseña incorrectos."
}
```

---

### 2. Gestión de Productos

Todos requieren token JWT excepto `GET /api/productos`.

#### Registrar producto
```http
POST /api/productos
Authorization: Bearer <token>
Content-Type: application/json

{
  "codigo": "PROD-006",
  "nombre": "Jabón para Platos 750ml",
  "descripcion": "Jabón líquido concentrado",
  "categoria": "Limpieza",
  "precio_unitario": 3.20,
  "stock_actual": 20,
  "stock_minimo": 5
}
```

#### Actualizar producto
```http
PUT /api/productos/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "precio_unitario": 3.50,
  "stock_minimo": 8
}
```

#### Eliminar producto
```http
DELETE /api/productos/:id
Authorization: Bearer <token>
```
*Nota: Elimina lógicamente (cambia estado a inactivo).*

#### Listar productos
```http
GET /api/productos
Authorization: Bearer <token>
```

---

### 3. Gestión de Inventario

#### Registrar entrada de producto
```http
POST /api/inventario/entrada
Authorization: Bearer <token>
Content-Type: application/json

{
  "producto_id": 1,
  "cantidad": 10,
  "motivo": "Compra al proveedor",
  "usuario_id": 1
}
```

#### Registrar salida de producto
```http
POST /api/inventario/salida
Authorization: Bearer <token>
Content-Type: application/json

{
  "producto_id": 1,
  "cantidad": 3,
  "motivo": "Venta a cliente",
  "usuario_id": 1
}
```
*Valida que haya stock suficiente. Si no, devuelve error 409.*

#### Consultar inventario actual
```http
GET /api/inventario/actual
Authorization: Bearer <token>
```
*Devuelve todos los productos con su stock actual e indica cuáles están bajo stock mínimo.*

---

### 4. Alertas y Reportes

#### Configurar alerta de stock mínimo
```http
POST /api/alertas/configurar
Authorization: Bearer <token>
Content-Type: application/json

{
  "producto_id": 2,
  "stock_minimo": 10
}
```

#### Ver alertas activas
```http
GET /api/alertas/activas
Authorization: Bearer <token>
```

#### Generar reporte de inventario
```http
GET /api/reportes/inventario
Authorization: Bearer <token>
```

#### Generar reporte de productos más vendidos
```http
GET /api/reportes/mas-vendidos?dias=30
Authorization: Bearer <token>
```

---

## 📮 Colección de Postman

Incluida en: `postman/Hogar_Style_API.postman_collection.json`

### Cómo importarla

1. Abre **Postman**.
2. Haz clic en **Import** (arriba a la izquierda).
3. Selecciona el archivo `Hogar_Style_API.postman_collection.json`.
4. La colección aparecerá en tu barra lateral.

### Variables de entorno en Postman

Crea un entorno con estas variables:

| Variable | Valor ejemplo |
|----------|---------------|
| `baseUrl` | `http://localhost:3000` |
| `token` | (dejar vacío, se llena tras el login) |

### Flujo recomendado de pruebas

1. **POST /api/auth/register** - Crear un usuario de prueba.
2. **POST /api/auth/login** - Iniciar sesión y copiar el `token`.
3. En Postman, configura la variable `token` con el valor obtenido.
4. Prueba las rutas protegidas (productos, inventario, alertas, reportes) enviando el token en el encabezado `Authorization: Bearer {{token}}`.

---

## 📁 Estructura del proyecto

```text
Web_API_Hogar_Style/
├── .env.example                    # Ejemplo de variables de entorno del backend
├── .gitignore                      # Archivos ignorados por Git
├── package.json                    # Dependencias y scripts del backend
├── README.md                       # Documentación general
├── server.js                       # Punto de entrada de la API
├── config/
│   └── db.js                       # Conexión a MySQL (pool de conexiones)
├── controllers/
│   ├── authController.js           # Registro y login
│   ├── productController.js        # CRUD de productos
│   ├── inventoryController.js      # Entradas, salidas y alertas automáticas
│   ├── movementController.js       # Historial de movimientos
│   ├── alertsReportsController.js  # Alertas y reportes
│   ├── alertController.js          # Resolución manual de alertas
│   ├── categoryController.js       # Categorías derivadas de productos
│   └── userController.js           # Administración de usuarios
├── middleware/
│   ├── authMiddleware.js           # Verificación de token JWT
│   └── roleMiddleware.js           # Autorización por roles
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── inventoryRoutes.js
│   ├── alertsReportsRoutes.js
│   ├── categoryRoutes.js
│   └── userRoutes.js
├── database/
│   └── schema.sql                  # Esquema SQL de MySQL (XAMPP)
├── postman/
│   └── Hogar_Style_API.postman_collection.json
├── frontend/                       # Cliente React JS (GA7-220501096-AA4-EV03)
│   ├── src/
│   │   ├── components/             # UI reutilizable y layout
│   │   ├── pages/                  # Módulos funcionales
│   │   ├── services/               # Consumo de la API con Axios
│   │   ├── hooks/, context/, config/, utils/, styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── package.json
│   └── README.md
└── docs/
    ├── INFORME_TECNICO_GA7-220501096-AA4-EV03.md
    └── capturas/                   # Evidencias gráficas
```

Todos los archivos de código contienen **comentarios explicativos** en español.

---

## 📚 Documentación y capturas

- **Informe técnico de la evidencia GA7-220501096-AA4-EV03:** [`docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md`](docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md)
- **Capturas de pantalla:** [`docs/capturas/`](docs/capturas/)
- **Documentación del Front-End:** [`frontend/README.md`](frontend/README.md)

---

## 🔄 Control de versiones (GitHub)

El proyecto debe versionarse con Git y subirse a GitHub.

### Comandos iniciales

```bash
# Inicializar repositorio Git
git init

# Agregar todos los archivos
git add .

# Primer commit
git commit -m "feat: versión inicial API Hogar Style - autenticación, productos, inventario, alertas y reportes"

# Agregar repositorio remoto (reemplaza TU_USUARIO y TU_REPO)
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git

# Subir a GitHub
git branch -M main
git push -u origin main
```

### Flujo de trabajo sugerido

1. Crea una rama para cada funcionalidad: `git checkout -b feature/autenticacion`
2. Realiza commits descriptivos: `git commit -m "fix: validar stock insuficiente en salida"`
3. Haz pull request a `main` antes de fusionar.
4. Etiqueta versiones: `git tag v1.0.0`

---

## ✅ Lista de verificación del proyecto

- [x] API desarrollada en Node.js con Express.js
- [x] Base de datos MySQL (XAMPP) con esquema SQL
- [x] Registro e inicio de sesión de usuarios
- [x] Mensaje de autenticación satisfactoria / error de autenticación
- [x] Gestión de productos (registrar, actualizar, eliminar)
- [x] Gestión de inventario (entrada, salida, consultar actual)
- [x] Alertas de inventario mínimo
- [x] Reportes (inventario, productos más vendidos)
- [x] Autenticación con JWT para rutas protegidas
- [x] **Front-End en React JS con Vite, React Router y Axios**
- [x] **Módulos de login, dashboard, productos, categorías, inventario, alertas, reportes y usuarios**
- [x] **Rutas protegidas por sesión y por rol (403/404)**
- [x] **Diseño responsivo con la identidad visual de Hogar Style**
- [x] **Consumo real de la API REST, sin datos simulados ni credenciales de MySQL en el cliente**
- [x] **Validaciones, estados de carga, confirmaciones y manejo de errores**
- [x] **Capturas de pantalla e informe técnico en `docs/`**
- [x] Código con comentarios en español y JSDoc en módulos reutilizables
- [x] Colección de Postman incluida
- [x] Documentación completa (README raíz y README del Front-End)
- [x] Archivos listos para versionar en GitHub

---

## 👨‍💻 Autor y licencia

**Proyecto formativo:** Sistema de Control de Inventarios - Miscelánea Hogar Style

**Tecnologías:** Node.js, Express.js, MySQL, JWT, bcrypt, React JS, Vite, React Router, Axios, Postman y GitHub.

**Licencia:** MIT

---

> 💡 **Tip:** Si tienes problemas de conexión con MySQL, verifica que XAMPP esté ejecutándose y que el puerto 3306 esté libre. Para reiniciar MySQL en XAMPP, detén el servicio y vuelve a iniciarlo desde el panel de control.