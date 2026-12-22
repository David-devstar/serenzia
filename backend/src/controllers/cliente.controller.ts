import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

// 1. Obtener todos los clientes del administrador autenticado
export const getClientes = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const result = await pool.query(
      `SELECT 
         "Id_Cliente", 
         "Cliente", 
         "Nacionalidad", 
         "Empresa", 
         "contacto", 
         "Estado", 
         "Facturacion", 
         TO_CHAR(COALESCE("Alta", CURRENT_DATE), 'DD Mon YYYY') as "Alta"
       FROM clientes 
       WHERE admin_id = $1
       ORDER BY "Id_Cliente" DESC`,
      [adminId]
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    return res.status(500).json({ message: 'Error interno al consultar clientes' });
  }
};

// 2. Crear un nuevo cliente
export const createCliente = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const { Cliente, Nacionalidad, Empresa, contacto, Estado, Facturacion } = req.body;

    const result = await pool.query(
      `INSERT INTO clientes ("Cliente", "Nacionalidad", "Empresa", "contacto", "Estado", "Facturacion", admin_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING 
         "Id_Cliente", 
         "Cliente", 
         "Nacionalidad", 
         "Empresa", 
         "contacto", 
         "Estado", 
         "Facturacion", 
         TO_CHAR("Alta", 'DD Mon YYYY') as "Alta"`,
      [Cliente, Nacionalidad, Empresa, contacto, Estado, Facturacion, adminId]
    );

    return res.status(201).json({
      message: 'Cliente creado con éxito',
      cliente: result.rows[0],
    });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    return res.status(500).json({ message: 'Error al registrar el cliente' });
  }
};

// 3. Actualizar cliente existente
export const updateCliente = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    const { id } = req.params;
    if (!adminId) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const { Cliente, Nacionalidad, Empresa, contacto, Estado, Facturacion } = req.body;

    const result = await pool.query(
      `UPDATE clientes 
       SET "Cliente" = $1, "Nacionalidad" = $2, "Empresa" = $3, "contacto" = $4, "Estado" = $5, "Facturacion" = $6
       WHERE "Id_Cliente" = $7 AND admin_id = $8
       RETURNING 
         "Id_Cliente", 
         "Cliente", 
         "Nacionalidad", 
         "Empresa", 
         "contacto", 
         "Estado", 
         "Facturacion", 
         TO_CHAR("Alta", 'DD Mon YYYY') as "Alta"`,
      [Cliente, Nacionalidad, Empresa, contacto, Estado, Facturacion, id, adminId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cliente no encontrado o sin permisos' });
    }

    return res.status(200).json({
      message: 'Cliente actualizado correctamente',
      cliente: result.rows[0],
    });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    return res.status(500).json({ message: 'Error interno al actualizar' });
  }
};

// 4. Eliminar cliente
export const deleteCliente = async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user?.id;
    const { id } = req.params;
    if (!adminId) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const result = await pool.query(
      `DELETE FROM clientes WHERE "Id_Cliente" = $1 AND admin_id = $2 RETURNING "Id_Cliente"`,
      [id, adminId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cliente no encontrado o sin permisos' });
    }

    return res.status(200).json({ message: 'Cliente eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    return res.status(500).json({ message: 'Error al eliminar el cliente' });
  }
};
