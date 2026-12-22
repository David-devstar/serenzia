# Serenzia — Plataforma SaaS de Administración de Comercios Multiempresa

**Serenzia** es una aplicación web **full-stack multiempresa** diseñada para que múltiples comercios y tiendas digitales gestionen su operación diaria desde un panel administrativo centralizado, con aislamiento de datos por empresa, autenticación segura y un editor visual modular de tienda (**Serenzia Studio**).

> **Rol:** Desarrollador Full Stack (arquitectura frontend, API REST, modelo relacional en PostgreSQL y autenticación).

---

## Vista previa

Muestra de la vitrina digital y el catálogo destacado de **Serenzia**:

![Serenzia — Portada principal de la tienda](docs/screenshots/serenzia-hero.jpg)

![Serenzia — Sección de piezas destacadas del catálogo](docs/screenshots/serenzia-piezas-destacadas.jpg)

---

## ¿Para qué sirve?

Permite a cada negocio registrado administrar su propia cuenta, catálogo, clientes, inventario y equipo de trabajo dentro de una misma plataforma:

- **Administración centralizada:** Control de productos, categorías, clientes y movimientos de inventario desde una sola interfaz.
- **Aislamiento multiempresa:** Cada cuenta de administrador está vinculada a su propio comercio (`comercios`), perfil personal y equipo de trabajadores.
- **Seguridad y acceso:** Registro, inicio de sesión con **JWT** y recuperación de contraseña por correo mediante código de verificación temporal.
- **Personalización visual:** Incluye **Serenzia Studio**, un constructor visual por bloques para diseñar y previsualizar la vitrina digital en escritorio, tablet y móvil.

---

## Funcionalidades principales

### Autenticación y gestión de cuentas (`/api/auth`)
- Registro de administrador y creación/vinculación automática de su comercio.
- Inicio de sesión protegido con **JWT** (expiración de 8 horas) y contraseñas encriptadas con **bcryptjs**.
- Middleware de verificación de token en todos los endpoints privados.
- Flujo completo de recuperación de contraseña por correo electrónico (**Nodemailer**) con código de 6 dígitos y vigencia de 15 minutos (`/forgot-password`, `/verify-code`, `/reset-password`).

### Panel administrativo (`admin.serenzia`)
- **Dashboard:** Vista general de la operación y métricas visuales con gráficos interactivos (**Recharts**).
- **Productos (`/api/productos`):** Gestión CRUD del catálogo de productos.
- **Categorías (`/api/categorias`):** Gestión CRUD y organización de categorías.
- **Clientes (`/api/clientes`):** Gestión CRUD de la base de clientes.
- **Inventario (`/api/inventario`):** Consulta de existencias, estadísticas, flujo mensual y registro de bajas de stock.
- **Perfil y empresa (`/api/perfil`):** Edición de datos personales, configuración de visibilidad pública, datos de la empresa/comercio y alta/baja de trabajadores.
- **Reportes:** Módulo de visualización analítica con gráficos de área, barras, pastel y radar *(actualmente con datos de demostración para visualización de KPIs)*.

### Serenzia Studio (`/studio`)
- Editor visual basado en bloques personalizables (portada, colecciones, productos, servicios, métricas, testimonios, preguntas frecuentes, newsletter, CTA, entre otros).
- Presets de color de marca y temas oscuros.
- Historial de cambios con deshacer/rehacer (*undo/redo*) y persistencia local.
- Vista previa adaptable para **escritorio, tablet y móvil**.

---

## Stack tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, React Router 7, Recharts, Lucide React, CSS |
| **Backend** | Node.js, Express 5, TypeScript, JWT (`jsonwebtoken`), bcryptjs, Nodemailer, CORS, dotenv |
| **Base de datos** | PostgreSQL (`pg`) |
| **Herramientas** | Git, GitHub, ESLint, `tsx`, `nodemon` |

---

## Arquitectura del proyecto

```text
serenzia/
├── admin.serenzia/          # Frontend SPA (React + Vite + TypeScript)
│   └── src/
│       ├── config/          # Configuración de la URL de la API
│       ├── pages/           # Login, Registro, Recuperación, Dashboard, Perfil y Studio
│       ├── routes/          # Rutas de la aplicación
│       ├── services/        # Servicios de comunicación con el backend
│       └── styles/          # Estilos globales, variables y tema
├── backend/                 # API REST (Express + TypeScript + PostgreSQL)
│   └── src/
│       ├── config/          # Conexión a PostgreSQL e inicialización automática de tablas
│       ├── controllers/     # Lógica de negocio por módulo
│       ├── middlewares/     # Autenticación JWT y validación
│       ├── repositories/    # Acceso a datos
│       ├── routes/          # Definición de endpoints REST
│       ├── services/        # Servicios auxiliares
│       └── utils/           # Utilidades compartidas
├── backend/.env.example     # Plantilla de variables de entorno
├── docs/screenshots/        # Capturas de muestra incluidas en el README
└── package.json
```

### API REST disponible

| Ruta base | Descripción |
| :--- | :--- |
| `GET /api/health` | Verificación de estado de la API |
| `/api/auth` | Registro, login y recuperación de contraseña |
| `/api/productos` | CRUD de productos *(JWT)* |
| `/api/categorias` | CRUD de categorías *(JWT)* |
| `/api/clientes` | CRUD de clientes *(JWT)* |
| `/api/inventario` | Lista, estadísticas, flujo mensual y bajas *(JWT)* |
| `/api/perfil` | Perfil personal, visibilidad, empresa y trabajadores *(JWT)* |

---

## Instalación y ejecución local

### Requisitos previos
- Node.js **v18 o superior**
- npm
- PostgreSQL en ejecución

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Configura en `backend/.env` tus credenciales de PostgreSQL, una clave `JWT_SECRET` segura y tus credenciales SMTP (`EMAIL_USER` / `EMAIL_PASS`) para el envío de códigos de recuperación de contraseña. Las tablas principales se crean automáticamente al iniciar el servidor (`initDb`).

```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

### 2. Frontend (`admin.serenzia`)

```bash
cd admin.serenzia
npm install
npm run dev
```

Por defecto, el frontend consume la API en `http://localhost:5001` (configurable en `admin.serenzia/src/config/api.ts`).

```bash
# Build de producción
npm run build
```

---

## Seguridad

- Los archivos `.env` con credenciales reales están excluidos mediante `.gitignore`; utiliza `backend/.env.example` como referencia.
- Las contraseñas se almacenan encriptadas con `bcryptjs` y los endpoints protegidos requieren autenticación Bearer con `JWT`.
- Los scripts locales temporales de depuración y migración con credenciales de desarrollo permanecen excluidos del repositorio.

---

## Licencia

Este proyecto está bajo la licencia [MIT](LICENSE).
