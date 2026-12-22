import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'Serenzia',
  password: process.env.DB_PASSWORD || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432'),
});

export const initDb = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Conectado a PostgreSQL exitosamente');
    
    // Crear tabla de administradores si no existe
    await client.query(`
      CREATE TABLE IF NOT EXISTS administrators (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        phone VARCHAR(20) NOT NULL,
        role VARCHAR(50) NOT NULL,
        department VARCHAR(100) NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Crear tabla de login si no existe
    await client.query(`
      CREATE TABLE IF NOT EXISTS login (
        id SERIAL PRIMARY KEY,
        correo VARCHAR(150) UNIQUE NOT NULL,
        contrasena VARCHAR(255) NOT NULL,
        admin_id INTEGER REFERENCES administrators(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Crear tabla de recuperarclave si no existe
    await client.query(`
      CREATE TABLE IF NOT EXISTS recuperarclave (
        Id_recuperarclave SERIAL PRIMARY KEY,
        Correo VARCHAR(150) NOT NULL,
        Codigo VARCHAR(10) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Crear tabla y secuencia de Categoria si no existe
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Categoria" (
        "Id_Categoria" SERIAL PRIMARY KEY,
        "Categoria" TEXT NOT NULL,
        "Descripcion" TEXT NOT NULL,
        "Productos" INTEGER NOT NULL DEFAULT 0,
        "Estado" TEXT NOT NULL DEFAULT 'Activo',
        "Creado" TEXT NOT NULL
      );

      CREATE SEQUENCE IF NOT EXISTS "Categoria_Id_Categoria_seq";
      ALTER TABLE "Categoria" ALTER COLUMN "Id_Categoria" SET DEFAULT nextval('"Categoria_Id_Categoria_seq"');
      ALTER SEQUENCE "Categoria_Id_Categoria_seq" OWNED BY "Categoria"."Id_Categoria";
    `);

    // Asegurar columnas de perfil extendido en administrators
    await client.query(`
      ALTER TABLE administrators
        ADD COLUMN IF NOT EXISTS tipo_comercio VARCHAR(255),
        ADD COLUMN IF NOT EXISTS documento VARCHAR(80),
        ADD COLUMN IF NOT EXISTS ciudad VARCHAR(120),
        ADD COLUMN IF NOT EXISTS fecha_nacimiento VARCHAR(40);
    `);

    // Asegurar tabla comercios y sus columnas de perfil empresarial
    await client.query(`
      CREATE TABLE IF NOT EXISTS comercios (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(150) NOT NULL,
        slug VARCHAR(160) UNIQUE NOT NULL,
        tipo_comercio VARCHAR(150),
        email_contacto VARCHAR(150),
        estado VARCHAR(50) DEFAULT 'Activo',
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        admin_id INTEGER REFERENCES administrators(id) ON DELETE CASCADE
      );

      ALTER TABLE comercios
        ADD COLUMN IF NOT EXISTS admin_id INTEGER REFERENCES administrators(id) ON DELETE CASCADE,
        ADD COLUMN IF NOT EXISTS nit VARCHAR(80),
        ADD COLUMN IF NOT EXISTS telefono VARCHAR(60),
        ADD COLUMN IF NOT EXISTS direccion VARCHAR(255),
        ADD COLUMN IF NOT EXISTS sitio_web VARCHAR(255),
        ADD COLUMN IF NOT EXISTS descripcion TEXT;
    `);

    // Asegurar tabla Perfil_Personales con PK autoincremental, tipos seguros y aislamiento por empresa
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Perfil_Personales" (
        "Id_Personal" SERIAL PRIMARY KEY,
        "Nombre_Completo" TEXT NOT NULL,
        "Correo" TEXT NOT NULL,
        "Telefono" VARCHAR(60),
        "Documento" VARCHAR(80),
        "Ciudad" TEXT,
        "Fecha_Nacimiento" DATE,
        admin_id INTEGER UNIQUE REFERENCES administrators(id) ON DELETE CASCADE,
        comercio_id INTEGER REFERENCES comercios(id) ON DELETE SET NULL,
        es_publico BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE SEQUENCE IF NOT EXISTS "Perfil_Personales_Id_Personal_seq";
      SELECT setval(
        '"Perfil_Personales_Id_Personal_seq"',
        COALESCE((SELECT MAX("Id_Personal") FROM "Perfil_Personales"), 0) + 1,
        false
      );
      ALTER TABLE "Perfil_Personales"
        ALTER COLUMN "Id_Personal" SET DEFAULT nextval('"Perfil_Personales_Id_Personal_seq"');
      ALTER SEQUENCE "Perfil_Personales_Id_Personal_seq" OWNED BY "Perfil_Personales"."Id_Personal";

      ALTER TABLE "Perfil_Personales"
        ALTER COLUMN "Telefono" TYPE VARCHAR(60) USING "Telefono"::text,
        ALTER COLUMN "Telefono" DROP NOT NULL,
        ALTER COLUMN "Documento" TYPE VARCHAR(80) USING "Documento"::text,
        ALTER COLUMN "Documento" DROP NOT NULL,
        ALTER COLUMN "Ciudad" DROP NOT NULL,
        ALTER COLUMN "Fecha_Nacimiento" DROP NOT NULL;

      ALTER TABLE "Perfil_Personales"
        ADD COLUMN IF NOT EXISTS admin_id INTEGER UNIQUE REFERENCES administrators(id) ON DELETE CASCADE,
        ADD COLUMN IF NOT EXISTS comercio_id INTEGER REFERENCES comercios(id) ON DELETE SET NULL,
        ADD COLUMN IF NOT EXISTS es_publico BOOLEAN NOT NULL DEFAULT FALSE,
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    `);

    // Crear tabla de trabajadores vinculada a cada administrador
    await client.query(`
      CREATE TABLE IF NOT EXISTS trabajadores (
        id SERIAL PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES administrators(id) ON DELETE CASCADE,
        comercio_id INTEGER REFERENCES comercios(id) ON DELETE SET NULL,
        nombre VARCHAR(150) NOT NULL,
        cargo VARCHAR(120) NOT NULL,
        correo VARCHAR(150),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Tablas inicializadas correctamente');
    client.release();
  } catch (err) {
    console.error('❌ Error al conectar con PostgreSQL:', err);
  }
};

export default pool;
