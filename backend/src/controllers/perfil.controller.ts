import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

const buildSlug = (text: string, adminId: number): string => {
  const base = text
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base ? `${base}-${adminId}` : `comercio-${adminId}`;
};

const normalizeBirthDate = (raw?: string | null): string | null => {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let iso = trimmed;
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (ddmmyyyy) {
    iso = `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new Error('INVALID_DATE');
  }

  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) {
    throw new Error('INVALID_DATE');
  }
  return iso;
};

const ensureAdminComercio = async (
  adminId: number,
  nombre: string,
  tipoComercio: string,
  email: string
): Promise<{ id: number; slug: string }> => {
  const existing = await pool.query(
    'SELECT id, slug FROM comercios WHERE admin_id = $1 ORDER BY id ASC LIMIT 1',
    [adminId]
  );
  if (existing.rows.length > 0) {
    return { id: existing.rows[0].id, slug: existing.rows[0].slug };
  }

  const baseSlug = buildSlug(nombre || 'comercio', adminId);
  const slugCheck = await pool.query('SELECT id FROM comercios WHERE slug = $1', [baseSlug]);
  const finalSlug = slugCheck.rows.length > 0 ? `${baseSlug}-${Date.now()}` : baseSlug;

  const inserted = await pool.query(
    `INSERT INTO comercios (nombre, slug, tipo_comercio, email_contacto, estado, admin_id)
     VALUES ($1, $2, $3, $4, 'Activo', $5)
     RETURNING id, slug`,
    [
      (nombre || 'Mi Comercio').trim(),
      finalSlug,
      (tipoComercio || 'Comercio minorista').trim(),
      (email || '').trim(),
      adminId
    ]
  );
  return { id: inserted.rows[0].id, slug: inserted.rows[0].slug };
};

const computeYearsActive = (createdAt?: string | Date | null): number => {
  if (!createdAt) return 1;
  const start = new Date(createdAt).getTime();
  if (Number.isNaN(start)) return 1;
  const diffYears = (Date.now() - start) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(1, Math.floor(diffYears) || 1);
};

export const getPerfil = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const adminRes = await pool.query(
      `SELECT id, name, email, phone, role, department, tipo_comercio,
              documento, ciudad, fecha_nacimiento, created_at
       FROM administrators
       WHERE id = $1`,
      [adminId]
    );

    if (adminRes.rows.length === 0) {
      return res.status(404).json({ message: 'Administrador no encontrado' });
    }

    const adminRow = adminRes.rows[0];

    const ppRes = await pool.query(
      `SELECT "Id_Personal" AS id_personal,
              "Nombre_Completo" AS nombre_completo,
              "Correo" AS correo,
              "Telefono" AS telefono,
              "Documento" AS documento,
              "Ciudad" AS ciudad,
              TO_CHAR("Fecha_Nacimiento", 'YYYY-MM-DD') AS fecha_nacimiento,
              comercio_id,
              es_publico
       FROM "Perfil_Personales"
       WHERE admin_id = $1
       LIMIT 1`,
      [adminId]
    );

    const pp = ppRes.rows[0];

    const comRes = await pool.query(
      `SELECT id, nombre, slug, tipo_comercio, email_contacto, estado,
              fecha_creacion, nit, telefono, direccion, sitio_web, descripcion
       FROM comercios
       WHERE admin_id = $1
       ORDER BY id ASC
       LIMIT 1`,
      [adminId]
    );

    const comercioRow = comRes.rows[0];

    let normalizedAdminDate = adminRow.fecha_nacimiento || '';
    try {
      normalizedAdminDate = normalizeBirthDate(adminRow.fecha_nacimiento) || '';
    } catch {
      normalizedAdminDate = adminRow.fecha_nacimiento || '';
    }

    const admin = {
      ...adminRow,
      name: pp?.nombre_completo ?? adminRow.name,
      email: pp?.correo ?? adminRow.email,
      phone: pp?.telefono ?? adminRow.phone,
      documento: pp?.documento ?? adminRow.documento ?? '',
      ciudad: pp?.ciudad ?? adminRow.ciudad ?? '',
      fecha_nacimiento: pp?.fecha_nacimiento ?? normalizedAdminDate,
      id_personal: pp?.id_personal ?? null,
      comercio_id: pp?.comercio_id ?? comercioRow?.id ?? null,
      comercio_slug: comercioRow?.slug ?? null,
      es_publico: Boolean(pp?.es_publico ?? false)
    };

    const empresa =
      comercioRow
        ? comercioRow
        : {
            id: null,
            nombre: admin.name || '',
            slug: buildSlug(admin.name || 'comercio', adminId),
            tipo_comercio: admin.tipo_comercio || admin.department || '',
            email_contacto: admin.email || '',
            estado: 'Activo',
            fecha_creacion: admin.created_at,
            nit: '',
            telefono: admin.phone || '',
            direccion: '',
            sitio_web: '',
            descripcion: ''
          };

    const workersRes = await pool.query(
      `SELECT id, admin_id, comercio_id, nombre, cargo, correo, created_at
       FROM trabajadores
       WHERE admin_id = $1
       ORDER BY id ASC`,
      [adminId]
    );

    return res.json({
      admin,
      empresa,
      trabajadores: workersRes.rows,
      stats: {
        totalTrabajadores: workersRes.rows.length,
        aniosActivo: computeYearsActive(empresa.fecha_creacion || admin.created_at)
      }
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    return res.status(500).json({ message: 'Error interno al consultar el perfil' });
  }
};

export const updateDatosPersonales = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const { name, email, phone, documento, ciudad, fecha_nacimiento, es_publico } = req.body;

    if (!name || !name.trim() || !email || !email.trim()) {
      return res.status(400).json({ message: 'El nombre completo y el correo son obligatorios' });
    }

    let birthDateIso: string | null = null;
    try {
      birthDateIso = normalizeBirthDate(fecha_nacimiento);
    } catch {
      return res.status(400).json({ message: 'La fecha de nacimiento debe tener un formato válido (AAAA-MM-DD)' });
    }

    const emailCheck = await pool.query(
      'SELECT id FROM administrators WHERE email = $1 AND id <> $2',
      [email.trim(), adminId]
    );
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ message: 'El correo electrónico ya está en uso por otro administrador' });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
    const trimmedDoc = documento && typeof documento === 'string' && documento.trim() ? documento.trim() : null;
    const trimmedCity = ciudad && typeof ciudad === 'string' && ciudad.trim() ? ciudad.trim() : null;

    const updateRes = await pool.query(
      `UPDATE administrators
       SET name = $1,
           email = $2,
           phone = COALESCE($3, phone),
           documento = $4,
           ciudad = $5,
           fecha_nacimiento = $6
       WHERE id = $7
       RETURNING id, name, email, phone, role, department, tipo_comercio,
                 documento, ciudad, fecha_nacimiento, created_at`,
      [
        trimmedName,
        trimmedEmail,
        trimmedPhone,
        trimmedDoc,
        trimmedCity,
        birthDateIso,
        adminId
      ]
    );

    if (updateRes.rows.length === 0) {
      return res.status(404).json({ message: 'Administrador no encontrado' });
    }

    const adminRow = updateRes.rows[0];
    const comercio = await ensureAdminComercio(
      adminId,
      trimmedName,
      adminRow.tipo_comercio || adminRow.department || 'Comercio minorista',
      trimmedEmail
    );

    const existingPP = await pool.query(
      'SELECT "Id_Personal", es_publico FROM "Perfil_Personales" WHERE admin_id = $1 LIMIT 1',
      [adminId]
    );
    const nextPublico =
      typeof es_publico === 'boolean'
        ? es_publico
        : Boolean(existingPP.rows[0]?.es_publico ?? false);

    const ppUpsert = await pool.query(
      `INSERT INTO "Perfil_Personales" (
         "Nombre_Completo", "Correo", "Telefono", "Documento", "Ciudad", "Fecha_Nacimiento",
         admin_id, comercio_id, es_publico, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6::date, $7, $8, $9, CURRENT_TIMESTAMP)
       ON CONFLICT (admin_id)
       DO UPDATE SET
         "Nombre_Completo" = EXCLUDED."Nombre_Completo",
         "Correo" = EXCLUDED."Correo",
         "Telefono" = EXCLUDED."Telefono",
         "Documento" = EXCLUDED."Documento",
         "Ciudad" = EXCLUDED."Ciudad",
         "Fecha_Nacimiento" = EXCLUDED."Fecha_Nacimiento",
         comercio_id = COALESCE("Perfil_Personales".comercio_id, EXCLUDED.comercio_id),
         es_publico = EXCLUDED.es_publico,
         updated_at = CURRENT_TIMESTAMP
       RETURNING "Id_Personal" AS id_personal,
                 "Nombre_Completo" AS name,
                 "Correo" AS email,
                 "Telefono" AS phone,
                 "Documento" AS documento,
                 "Ciudad" AS ciudad,
                 TO_CHAR("Fecha_Nacimiento", 'YYYY-MM-DD') AS fecha_nacimiento,
                 comercio_id,
                 es_publico`,
      [
        trimmedName,
        trimmedEmail,
        trimmedPhone || null,
        trimmedDoc,
        trimmedCity,
        birthDateIso,
        adminId,
        comercio.id,
        nextPublico
      ]
    );

    const ppRow = ppUpsert.rows[0];

    return res.json({
      message: 'Datos personales actualizados correctamente',
      admin: {
        ...adminRow,
        ...ppRow,
        fecha_nacimiento: ppRow.fecha_nacimiento || '',
        comercio_slug: comercio.slug
      }
    });
  } catch (error) {
    console.error('Error al actualizar datos personales:', error);
    return res.status(500).json({ message: 'Error interno al actualizar los datos personales' });
  }
};

export const updateVisibilidadPublica = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const { es_publico } = req.body;
    if (typeof es_publico !== 'boolean') {
      return res.status(400).json({ message: 'El valor de visibilidad pública debe ser booleano' });
    }

    const adminRes = await pool.query(
      `SELECT id, name, email, phone, department, tipo_comercio, documento, ciudad, fecha_nacimiento
       FROM administrators
       WHERE id = $1`,
      [adminId]
    );
    if (adminRes.rows.length === 0) {
      return res.status(404).json({ message: 'Administrador no encontrado' });
    }

    const adminRow = adminRes.rows[0];
    const comercio = await ensureAdminComercio(
      adminId,
      adminRow.name,
      adminRow.tipo_comercio || adminRow.department || 'Comercio minorista',
      adminRow.email
    );

    let birthDateIso: string | null = null;
    try {
      birthDateIso = normalizeBirthDate(adminRow.fecha_nacimiento);
    } catch {
      birthDateIso = null;
    }

    const upsertRes = await pool.query(
      `INSERT INTO "Perfil_Personales" (
         "Nombre_Completo", "Correo", "Telefono", "Documento", "Ciudad", "Fecha_Nacimiento",
         admin_id, comercio_id, es_publico, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6::date, $7, $8, $9, CURRENT_TIMESTAMP)
       ON CONFLICT (admin_id)
       DO UPDATE SET
         comercio_id = COALESCE("Perfil_Personales".comercio_id, EXCLUDED.comercio_id),
         es_publico = EXCLUDED.es_publico,
         updated_at = CURRENT_TIMESTAMP
       RETURNING "Id_Personal" AS id_personal, es_publico, comercio_id`,
      [
        adminRow.name,
        adminRow.email,
        adminRow.phone || null,
        adminRow.documento || null,
        adminRow.ciudad || null,
        birthDateIso,
        adminId,
        comercio.id,
        es_publico
      ]
    );

    const row = upsertRes.rows[0];
    return res.json({
      message: es_publico
        ? 'Tus datos de contacto ahora están públicos en tu tienda de Serenzia'
        : 'Tus datos personales ahora son confidenciales',
      es_publico: row.es_publico,
      id_personal: row.id_personal,
      comercio_id: row.comercio_id,
      comercio_slug: comercio.slug
    });
  } catch (error) {
    console.error('Error al actualizar visibilidad pública:', error);
    return res.status(500).json({ message: 'Error interno al actualizar la visibilidad del perfil' });
  }
};

export const updateEmpresa = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const { nombre, nit, tipo_comercio, telefono, direccion, sitio_web, descripcion } = req.body;

    if (!nombre || !nombre.trim()) {
      return res.status(400).json({ message: 'La razón social o nombre de la empresa es obligatorio' });
    }

    const existing = await pool.query(
      'SELECT id FROM comercios WHERE admin_id = $1 ORDER BY id ASC LIMIT 1',
      [adminId]
    );

    let result;
    if (existing.rows.length > 0) {
      result = await pool.query(
        `UPDATE comercios
         SET nombre = $1,
             nit = $2,
             tipo_comercio = COALESCE($3, tipo_comercio),
             telefono = $4,
             direccion = $5,
             sitio_web = $6,
             descripcion = $7
         WHERE id = $8 AND admin_id = $9
         RETURNING id, nombre, slug, tipo_comercio, email_contacto, estado,
                   fecha_creacion, nit, telefono, direccion, sitio_web, descripcion`,
        [
          nombre.trim(),
          nit ? nit.trim() : null,
          tipo_comercio ? tipo_comercio.trim() : null,
          telefono ? telefono.trim() : null,
          direccion ? direccion.trim() : null,
          sitio_web ? sitio_web.trim() : null,
          descripcion ? descripcion.trim() : null,
          existing.rows[0].id,
          adminId
        ]
      );
    } else {
      const adminRes = await pool.query('SELECT email FROM administrators WHERE id = $1', [adminId]);
      const adminEmail = adminRes.rows[0]?.email || '';
      const slug = buildSlug(nombre, adminId);

      result = await pool.query(
        `INSERT INTO comercios (
           nombre, slug, tipo_comercio, email_contacto, estado, admin_id,
           nit, telefono, direccion, sitio_web, descripcion
         )
         VALUES ($1, $2, $3, $4, 'Activo', $5, $6, $7, $8, $9, $10)
         RETURNING id, nombre, slug, tipo_comercio, email_contacto, estado,
                   fecha_creacion, nit, telefono, direccion, sitio_web, descripcion`,
        [
          nombre.trim(),
          slug,
          tipo_comercio ? tipo_comercio.trim() : 'Comercio minorista',
          adminEmail,
          adminId,
          nit ? nit.trim() : null,
          telefono ? telefono.trim() : null,
          direccion ? direccion.trim() : null,
          sitio_web ? sitio_web.trim() : null,
          descripcion ? descripcion.trim() : null
        ]
      );
    }

    return res.json({
      message: 'Información de la empresa actualizada correctamente',
      empresa: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar empresa:', error);
    return res.status(500).json({ message: 'Error interno al actualizar la información de la empresa' });
  }
};

export const addTrabajador = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const { nombre, cargo, correo } = req.body;

    if (!nombre || !nombre.trim()) {
      return res.status(400).json({ message: 'El nombre del trabajador es obligatorio' });
    }
    if (!cargo || !cargo.trim()) {
      return res.status(400).json({ message: 'El cargo del trabajador es obligatorio' });
    }

    const comRes = await pool.query(
      'SELECT id FROM comercios WHERE admin_id = $1 ORDER BY id ASC LIMIT 1',
      [adminId]
    );
    const comercioId = comRes.rows.length > 0 ? comRes.rows[0].id : null;

    const insertRes = await pool.query(
      `INSERT INTO trabajadores (admin_id, comercio_id, nombre, cargo, correo)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, admin_id, comercio_id, nombre, cargo, correo, created_at`,
      [adminId, comercioId, nombre.trim(), cargo.trim(), correo ? correo.trim() : null]
    );

    return res.status(201).json({
      message: 'Trabajador agregado al equipo',
      trabajador: insertRes.rows[0]
    });
  } catch (error) {
    console.error('Error al agregar trabajador:', error);
    return res.status(500).json({ message: 'Error interno al registrar el trabajador' });
  }
};

export const deleteTrabajador = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    const { id } = req.params;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const delRes = await pool.query(
      'DELETE FROM trabajadores WHERE id = $1 AND admin_id = $2 RETURNING id',
      [id, adminId]
    );

    if (delRes.rows.length === 0) {
      return res.status(404).json({ message: 'Trabajador no encontrado o sin permisos' });
    }

    return res.json({ message: 'Trabajador eliminado del equipo' });
  } catch (error) {
    console.error('Error al eliminar trabajador:', error);
    return res.status(500).json({ message: 'Error interno al eliminar el trabajador' });
  }
};
