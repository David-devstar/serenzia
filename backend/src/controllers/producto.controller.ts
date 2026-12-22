import { Request, Response } from 'express';
import pool from '../config/database';

export const getProductos = async (req: any, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id as "Id_Producto",
        p.nombre as "Nombre_Producto",
        p.imagen_url as "Imagen",
        p.descripcion as "Descripcion",
        CAST(p.precio AS FLOAT) as "Precio",
        COALESCE(p.stock, 0) as "Stock",
        p.categoria_id as "Ide_Categoria",
        COALESCE(c.nombre, 'General') as "Categoria",
        p.tag as "Tag",
        p.fecha_creacion as "Fecha_Creacion"
      FROM productos p
      INNER JOIN categorias c ON p.categoria_id = c.id
      WHERE c.admin_id = $1
      ORDER BY p.id DESC
    `, [req.user?.id]);
    return res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return res.status(500).json({ message: 'Error interno del servidor al consultar productos' });
  }
};

export const createProducto = async (req: any, res: Response) => {
  try {
    const { Nombre_Producto, Imagen, Descripcion, Precio, Stock, Ide_Categoria } = req.body;

    if (!Nombre_Producto || !Nombre_Producto.trim()) {
      return res.status(400).json({ message: 'El nombre del producto es obligatorio' });
    }

    const precioFinal = typeof Precio === 'number' ? Precio : parseFloat(Precio || '0');
    const stockFinal = typeof Stock === 'number' ? Stock : parseInt(Stock || '0', 10);

    if (isNaN(precioFinal) || precioFinal < 0) {
      return res.status(400).json({ message: 'Ingresa un precio válido mayor o igual a 0' });
    }

    if (isNaN(stockFinal) || stockFinal < 0) {
      return res.status(400).json({ message: 'Ingresa una cantidad de stock válida mayor o igual a 0' });
    }

    const imagenFinal = Imagen && Imagen.trim() 
      ? Imagen.trim() 
      : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800';

    const descFinal = Descripcion && Descripcion.trim() 
      ? Descripcion.trim() 
      : 'Sin descripción adicional';

    let catIdFinal = Ide_Categoria ? parseInt(Ide_Categoria, 10) : null;
    if (!catIdFinal) {
      const firstCat = await pool.query('SELECT id FROM categorias WHERE admin_id = $1 LIMIT 1', [req.user?.id]);
      if (firstCat.rows.length === 0) {
        return res.status(400).json({ message: 'No tienes categorías creadas. Crea una categoría primero.' });
      }
      catIdFinal = firstCat.rows[0].id;
    } else {
      const checkCat = await pool.query('SELECT id FROM categorias WHERE id = $1 AND admin_id = $2', [catIdFinal, req.user?.id]);
      if (checkCat.rows.length === 0) {
        return res.status(403).json({ message: 'Categoría inválida o no te pertenece' });
      }
    }

    // Obtener comercio_id del administrador para vincular a su tienda pública
    const comRes = await pool.query('SELECT id FROM comercios WHERE admin_id = $1 LIMIT 1', [req.user?.id]);
    const comercioId = comRes.rows.length > 0 ? comRes.rows[0].id : null;

    const result = await pool.query(
      `INSERT INTO productos (nombre, imagen_url, descripcion, precio, stock, categoria_id, comercio_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING 
         id as "Id_Producto",
         nombre as "Nombre_Producto",
         imagen_url as "Imagen",
         descripcion as "Descripcion",
         CAST(precio AS FLOAT) as "Precio",
         stock as "Stock",
         categoria_id as "Ide_Categoria"`,
      [Nombre_Producto.trim(), imagenFinal, descFinal, precioFinal, stockFinal, catIdFinal, comercioId]
    );

    let nuevoProducto = result.rows[0];

    // Fetch the category name to return it
    if (catIdFinal) {
      const catRes = await pool.query('SELECT nombre FROM categorias WHERE id = $1', [catIdFinal]);
      if (catRes.rows.length > 0) {
        nuevoProducto.Categoria = catRes.rows[0].nombre;
      }
    }
    return res.status(201).json({
      message: 'Producto guardado exitosamente',
      producto: nuevoProducto,
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    return res.status(500).json({ message: 'Error al registrar el producto en la base de datos' });
  }
};

export const updateProducto = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { Nombre_Producto, Imagen, Descripcion, Precio, Stock, Ide_Categoria } = req.body;

    // Verificar propiedad del producto
    const checkProd = await pool.query(`
      SELECT p.id FROM productos p
      INNER JOIN categorias c ON p.categoria_id = c.id
      WHERE p.id = $1 AND c.admin_id = $2
    `, [id, req.user?.id]);

    if (checkProd.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado o no tienes permiso' });
    }

    if (Ide_Categoria) {
      const checkCat = await pool.query('SELECT id FROM categorias WHERE id = $1 AND admin_id = $2', [Ide_Categoria, req.user?.id]);
      if (checkCat.rows.length === 0) {
        return res.status(403).json({ message: 'Categoría inválida o no te pertenece' });
      }
    }

    const result = await pool.query(
      `UPDATE productos
       SET nombre = COALESCE($1, nombre),
           imagen_url = COALESCE($2, imagen_url),
           descripcion = COALESCE($3, descripcion),
           precio = COALESCE($4, precio),
           stock = COALESCE($5, stock),
           categoria_id = COALESCE($6, categoria_id)
       WHERE id = $7
       RETURNING 
         id as "Id_Producto",
         nombre as "Nombre_Producto",
         imagen_url as "Imagen",
         descripcion as "Descripcion",
         CAST(precio AS FLOAT) as "Precio",
         stock as "Stock",
         categoria_id as "Ide_Categoria"`,
      [Nombre_Producto, Imagen, Descripcion, Precio, Stock, Ide_Categoria, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json({
      message: 'Producto actualizado exitosamente',
      producto: result.rows[0],
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    return res.status(500).json({ message: 'Error al actualizar el producto' });
  }
};

export const deleteProducto = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    // Verificar propiedad del producto
    const checkProd = await pool.query(`
      SELECT p.id FROM productos p
      INNER JOIN categorias c ON p.categoria_id = c.id
      WHERE p.id = $1 AND c.admin_id = $2
    `, [id, req.user?.id]);

    if (checkProd.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado o no tienes permiso' });
    }

    const result = await pool.query('DELETE FROM productos WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json({ message: 'Producto eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return res.status(500).json({ message: 'Error al eliminar el producto' });
  }
};
