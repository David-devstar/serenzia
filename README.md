# Serenzia

Aplicación de administración de comercios **Serenzia**, compuesta por un frontend en React + Vite + TypeScript y un backend en Node.js + Express + TypeScript + PostgreSQL.

## Estructura del proyecto

- `admin.serenzia/` — Panel administrativo web (React 19, Vite, TypeScript, React Router, Recharts, Lucide Icons).
- `backend/` — API REST (Express 5, TypeScript, PostgreSQL, JWT, bcryptjs, Nodemailer).
- `package.json` — Manifiesto raíz del proyecto.

## Requisitos previos

- Node.js (v18 o superior)
- npm
- PostgreSQL

## Configuración y ejecución local

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env` con tus credenciales de PostgreSQL, una clave `JWT_SECRET` segura y tus credenciales de correo (`EMAIL_USER` / `EMAIL_PASS`) para el envío de códigos de recuperación de contraseña.

Para iniciar en modo desarrollo:

```bash
npm run dev
```

Para compilar y ejecutar en producción:

```bash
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

Para compilar para producción:

```bash
npm run build
```

## Notas de seguridad

- Los archivos `.env` con credenciales reales están excluidos del control de versiones mediante `.gitignore`. Usa `backend/.env.example` como plantilla.
- Scripts locales temporales de depuración o migración con credenciales de desarrollo también se mantienen excluidos del repositorio.
