import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

export const registrarBaja = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { motivo, cantidad } = req.body;
    const admin_id = req.user?.id;

    if (!admin_id) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    if (!motivo || !cantidad || cantidad <= 0) {
      res.status(400).json({ error: 'Motivo y cantidad obligatorios' });
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const productRes = await client.query(`
        SELECT p.id, p.stock 
        FROM productos p
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.id = $1 AND c.admin_id = $2
      `, [id, admin_id]);

      if (productRes.rows.length === 0) {
        throw new Error('Producto no encontrado');
      }

      const currentStock = Number(productRes.rows[0].stock);
      if (currentStock < cantidad) {
        throw new Error(`Stock insuficiente. Stock actual: ${currentStock}`);
      }

      await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2',
        [cantidad, id]
      );

      const insertBaja = await client.query(
        'INSERT INTO bajas_inventario (producto_id, admin_id, motivo, cantidad) VALUES ($1, $2, $3, $4) RETURNING *',
        [id, admin_id, motivo, cantidad]
      );

      await client.query('COMMIT');

      res.status(201).json({ 
        message: 'Baja registrada correctamente', 
        baja: insertBaja.rows[0],
        newStock: currentStock - cantidad
      });
    } catch (error: any) {
      await client.query('ROLLBACK');
      res.status(400).json({ error: error.message });
    } finally {
      client.release();
    }
  } catch (error: any) {
    res.status(500).json({ error: 'Error interno' });
  }
};

export const getEstadisticasInventario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const admin_id = req.user?.id;
    if (!admin_id) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const stockQuery = await pool.query(
      `SELECT COALESCE(SUM(p.stock), 0) as total_stock,
              COALESCE(SUM(p.stock * p.precio), 0) as valor_total
       FROM productos p
       INNER JOIN categorias c ON p.categoria_id = c.id
       WHERE c.admin_id = $1`,
      [admin_id]
    );

    const stockStatus = await pool.query(
      `SELECT 
        COUNT(CASE WHEN p.stock <= 5 AND p.stock > 0 THEN 1 END) as bajo_minimo,
        COUNT(CASE WHEN p.stock = 0 THEN 1 END) as agotados
       FROM productos p
       INNER JOIN categorias c ON p.categoria_id = c.id
       WHERE c.admin_id = $1`,
      [admin_id]
    );

    const bajasQuery = await pool.query(
      `SELECT COALESCE(SUM(cantidad), 0) as total_bajas
       FROM bajas_inventario
       WHERE admin_id = $1`,
       [admin_id]
    );

    res.json({
      kpis: {
        totalStock: Number(stockQuery.rows[0].total_stock),
        valorTotal: parseFloat(stockQuery.rows[0].valor_total).toFixed(2),
        bajoMinimo: Number(stockStatus.rows[0].bajo_minimo),
        agotados: Number(stockStatus.rows[0].agotados),
        totalBajas: Number(bajasQuery.rows[0].total_bajas)
      }
    });

  } catch (error: any) {
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
};


export const getFlujoMensual = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const admin_id = req.user?.id;
    if (!admin_id) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    // Generate last 6 months labels
    const months: string[] = [];
    const monthKeys: { year: number; month: number; label: string }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString('es-ES', { month: 'short' });
      months.push(label);
      monthKeys.push({ year: d.getFullYear(), month: d.getMonth() + 1, label });
    }

    // Real entries: SUM of stock added per month from productos creation
    const entradasQuery = await pool.query(
      `SELECT
         EXTRACT(YEAR FROM p.fecha_creacion)::int AS yr,
         EXTRACT(MONTH FROM p.fecha_creacion)::int AS mo,
         COALESCE(SUM(p.stock), 0)::int AS total
       FROM productos p
       INNER JOIN categorias c ON p.categoria_id = c.id
       WHERE c.admin_id = $1
         AND p.fecha_creacion >= NOW() - INTERVAL '6 months'
       GROUP BY yr, mo`,
      [admin_id]
    );

    // Real sales: SUM of quantities sold per month from pedidos
    const ventasQuery = await pool.query(
      `SELECT
         EXTRACT(YEAR FROM pe.fecha_creacion)::int AS yr,
         EXTRACT(MONTH FROM pe.fecha_creacion)::int AS mo,
         COALESCE(SUM(dp.cantidad), 0)::int AS total
       FROM detalles_pedidos dp
       JOIN pedidos pe ON dp.pedido_id = pe.id
       JOIN productos p ON dp.producto_id = p.id
       JOIN categorias c ON p.categoria_id = c.id
       WHERE c.admin_id = $1
         AND pe.fecha_creacion >= NOW() - INTERVAL '6 months'
       GROUP BY yr, mo`,
      [admin_id]
    );

    // Real damages: SUM of bajas per month
    const dañosQuery = await pool.query(
      `SELECT
         EXTRACT(YEAR FROM bi.fecha_baja)::int AS yr,
         EXTRACT(MONTH FROM bi.fecha_baja)::int AS mo,
         COALESCE(SUM(bi.cantidad), 0)::int AS total
       FROM bajas_inventario bi
       WHERE bi.admin_id = $1
         AND bi.fecha_baja >= NOW() - INTERVAL '6 months'
       GROUP BY yr, mo`,
      [admin_id]
    );

    // Build lookup maps
    const makeMap = (rows: any[]) => {
      const m: Record<string, number> = {};
      rows.forEach(r => { m[`${r.yr}-${r.mo}`] = Number(r.total); });
      return m;
    };

    const entMap = makeMap(entradasQuery.rows);
    const venMap = makeMap(ventasQuery.rows);
    const danMap = makeMap(dañosQuery.rows);

    const flujo = monthKeys.map(mk => ({
      name: mk.label,
      Entradas: entMap[`${mk.year}-${mk.month}`] || 0,
      Ventas:   venMap[`${mk.year}-${mk.month}`] || 0,
      Dañados:  danMap[`${mk.year}-${mk.month}`] || 0,
    }));

    res.json({ flujo });
  } catch (error: any) {
    console.error('Error al obtener flujo mensual:', error);
    res.status(500).json({ error: 'Error interno al obtener flujo mensual' });
  }
};


export const getListaInventario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const admin_id = req.user?.id;
    if (!admin_id) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const query = `
      SELECT 
        p.id as "Id_Inventario",
        p.nombre as "Producto",
        COALESCE(c.nombre, 'General') as "Categoria",
        p.stock as "Stock",
        p.precio as "Precio",
        p.fecha_creacion as "Actualizado",
        'Predeterminado' as "Proveedor",
        COALESCE((SELECT SUM(cantidad) FROM detalles_pedidos dp JOIN pedidos pe ON dp.pedido_id = pe.id WHERE dp.producto_id = p.id AND pe.estado = 'completado'), 0) as "Vendido",
        COALESCE((SELECT SUM(cantidad) FROM bajas_inventario bi WHERE bi.producto_id = p.id AND bi.motivo = 'Dañado'), 0) as "Danado",
        COALESCE((SELECT SUM(cantidad) FROM bajas_inventario bi WHERE bi.producto_id = p.id AND bi.motivo = 'Mala Calidad'), 0) as "MalaCalidad"
      FROM productos p
      INNER JOIN categorias c ON p.categoria_id = c.id
      WHERE c.admin_id = $1
      ORDER BY p.id DESC
    `;

    const result = await pool.query(query, [admin_id]);
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error al obtener lista:', error);
    res.status(500).json({ error: 'Error interno' });
  }
};
