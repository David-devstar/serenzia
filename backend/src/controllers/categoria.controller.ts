import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getCategorias = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const result = await pool.query(`
      SELECT 
        c.id as "Id_Categoria",
        c.nombre as "Categoria",
        COALESCE(c.descripcion, 'Sin descripción') as "Descripcion",
        COUNT(p.id)::int as "Productos",
        COALESCE(c.estado, 'Activo') as "Estado",
        TO_CHAR(COALESCE(c.fecha_creacion, NOW()), 'DD Mon YYYY') as "Creado"
      FROM categorias c
      LEFT JOIN productos p ON p.categoria_id = c.id
      WHERE c.admin_id = $1
      GROUP BY c.id, c.nombre, c.descripcion, c.estado, c.fecha_creacion
      ORDER BY c.id DESC
    `, [adminId]);

    return res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return res.status(500).json({ message: 'Error interno del servidor al consultar categorías' });
  }
};

export const createCategoria = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    const { Categoria, Descripcion, Estado } = req.body;

    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    if (!Categoria || !Categoria.trim()) {
      return res.status(400).json({ message: 'El nombre de la categoría es obligatorio' });
    }

    const descFinal = Descripcion && Descripcion.trim() ? Descripcion.trim() : 'Sin descripción';
    const estadoFinal = Estado && ['Activo', 'Inactivo'].includes(Estado) ? Estado : 'Activo';

    // Obtener comercio_id del administrador para vincular su tienda
    const comRes = await pool.query('SELECT id FROM comercios WHERE admin_id = $1 LIMIT 1', [adminId]);
    const comercioId = comRes.rows.length > 0 ? comRes.rows[0].id : null;

    const insertResult = await pool.query(
      `INSERT INTO categorias (nombre, descripcion, estado, admin_id, comercio_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id as "Id_Categoria", nombre as "Categoria", descripcion as "Descripcion", estado as "Estado", TO_CHAR(fecha_creacion, 'DD Mon YYYY') as "Creado"`,
      [Categoria.trim(), descFinal, estadoFinal, adminId, comercioId]
    );

    const nuevaCategoria = {
      ...insertResult.rows[0],
      Productos: 0,
    };

    return res.status(201).json({
      message: 'Categoría guardada exitosamente',
      categoria: nuevaCategoria
    });
  } catch (error) {
    console.error('Error al crear categoría:', error);
    return res.status(500).json({ message: 'Error al registrar la categoría en la base de datos' });
  }
};

export const updateCategoria = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    const { id } = req.params;
    const { Categoria, Descripcion, Estado } = req.body;

    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    if (Categoria !== undefined && !Categoria.trim()) {
      return res.status(400).json({ message: 'El nombre de la categoría no puede estar vacío' });
    }

    const updateResult = await pool.query(
      `UPDATE categorias
       SET nombre = COALESCE($1, nombre),
           descripcion = COALESCE($2, descripcion),
           estado = COALESCE($3, estado)
       WHERE id = $4 AND admin_id = $5
       RETURNING id as "Id_Categoria", nombre as "Categoria", descripcion as "Descripcion", estado as "Estado", TO_CHAR(fecha_creacion, 'DD Mon YYYY') as "Creado"`,
      [Categoria ? Categoria.trim() : null, Descripcion !== undefined ? Descripcion.trim() : null, Estado || null, id, adminId]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ message: 'Categoría no encontrada o no autorizada para modificar' });
    }

    // Obtener el conteo de productos de la categoría actualizada
    const countRes = await pool.query('SELECT COUNT(*)::int as "Productos" FROM productos WHERE categoria_id = $1', [id]);
    const productosCount = countRes.rows[0]?.Productos || 0;

    return res.json({
      message: 'Categoría actualizada exitosamente',
      categoria: {
        ...updateResult.rows[0],
        Productos: productosCount,
      }
    });
  } catch (error) {
    console.error('Error al actualizar categoría:', error);
    return res.status(500).json({ message: 'Error al actualizar la categoría' });
  }
};

export const deleteCategoria = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    const { id } = req.params;

    if (!adminId) {
      return res.status(401).json({ message: 'Usuario no identificado' });
    }

    const deleteResult = await pool.query('DELETE FROM categorias WHERE id = $1 AND admin_id = $2 RETURNING id', [id, adminId]);

    if (deleteResult.rows.length === 0) {
      return res.status(404).json({ message: 'Categoría no encontrada o no autorizada para eliminar' });
    }

    return res.json({ message: 'Categoría eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar categoría:', error);
    return res.status(500).json({ message: 'Error al eliminar la categoría' });
  }
};
