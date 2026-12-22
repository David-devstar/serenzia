import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, role, department, tipo_comercio, password } = req.body;

    const finalTipoComercio = (tipo_comercio || department || '').trim();
    const finalRole = (role && role.trim()) ? role.trim() : 'Administrador';

    // Validación básica
    if (!name || !email || !phone || !finalTipoComercio || !password) {
      res.status(400).json({ 
        message: 'Todos los campos son obligatorios (Nombre, Correo, Teléfono, Tipo de Comercio y Contraseña)', 
        error: 'Todos los campos son obligatorios' 
      });
      return;
    }

    // Verificar si el usuario ya existe
    const userCheck = await pool.query('SELECT * FROM administrators WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      res.status(400).json({ 
        message: 'El correo electrónico ya está registrado', 
        error: 'El correo electrónico ya está registrado' 
      });
      return;
    }

    // Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insertar en la tabla administrators (actualizando name, role='Administrador', department y tipo_comercio)
    const newUser = await pool.query(
      `INSERT INTO administrators (name, email, phone, role, department, tipo_comercio, password) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id, name, email, role, department, tipo_comercio`,
      [name.trim(), email.trim(), phone.trim(), finalRole, finalTipoComercio, finalTipoComercio, hashedPassword]
    );

    const adminUser = newUser.rows[0];

    // Crear o sincronizar automáticamente el comercio en la tabla comercios
    try {
      let baseSlug = name.toLowerCase().trim()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      
      if (!baseSlug) baseSlug = `empresa-${adminUser.id}`;

      // Verificar si el slug ya existe
      let finalSlug = baseSlug;
      const slugCheck = await pool.query('SELECT id FROM comercios WHERE slug = $1', [finalSlug]);
      if (slugCheck.rows.length > 0) {
        finalSlug = `${baseSlug}-${adminUser.id}`;
      }

      const comInserted = await pool.query(
        `INSERT INTO comercios (nombre, slug, tipo_comercio, email_contacto, estado, admin_id)
         VALUES ($1, $2, $3, $4, 'Activo', $5)
         RETURNING id`,
        [name.trim(), finalSlug, finalTipoComercio, email.trim(), adminUser.id]
      );

      const comercioId = comInserted.rows[0]?.id ?? null;
      await pool.query(
        `INSERT INTO "Perfil_Personales" ("Nombre_Completo", "Correo", "Telefono", admin_id, comercio_id, es_publico)
         VALUES ($1, $2, $3, $4, $5, FALSE)
         ON CONFLICT (admin_id) DO NOTHING`,
        [name.trim(), email.trim(), phone.trim(), adminUser.id, comercioId]
      );
    } catch (comError) {
      console.error('Nota: Error al registrar en comercios (no bloqueante):', comError);
    }

    // Generar token JWT para inicio automático de sesión
    const token = jwt.sign(
      { 
        id: adminUser.id, 
        email: adminUser.email, 
        name: adminUser.name, 
        role: adminUser.role,
        tipo_comercio: adminUser.tipo_comercio
      },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '8h' }
    );

    res.status(201).json({ 
      message: 'Administrador registrado exitosamente',
      token,
      user: adminUser
    });
  } catch (error) {
    console.error('Error en el registro:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor al registrar', 
      error: 'Error interno del servidor al registrar' 
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Correo y contraseña son requeridos', error: 'Correo y contraseña son requeridos' });
      return;
    }

    // Buscar en la tabla administrators
    const userCheck = await pool.query('SELECT * FROM administrators WHERE email = $1', [email]);
    if (userCheck.rows.length === 0) {
      res.status(401).json({ message: 'Credenciales inválidas', error: 'Credenciales inválidas' });
      return;
    }

    const adminUser = userCheck.rows[0];

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, adminUser.password);
    if (!isValidPassword) {
      res.status(401).json({ message: 'Credenciales inválidas', error: 'Credenciales inválidas' });
      return;
    }

    // Generar token JWT
    const token = jwt.sign(
      { 
        id: adminUser.id, 
        email: adminUser.email, 
        name: adminUser.name, 
        role: adminUser.role,
        tipo_comercio: adminUser.tipo_comercio || adminUser.department
      },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '8h' }
    );

    res.status(200).json({
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        department: adminUser.department,
        tipo_comercio: adminUser.tipo_comercio || adminUser.department
      }
    });
  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ message: 'Error interno del servidor en inicio de sesión', error: 'Error interno del servidor en inicio de sesión' });
  }
};
