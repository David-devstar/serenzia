import { Router } from 'express';
import {
  getProductos,
  createProducto,
  updateProducto,
  deleteProducto,
} from '../controllers/producto.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticateToken, getProductos);
router.post('/', authenticateToken, createProducto);
router.put('/:id', authenticateToken, updateProducto);
router.delete('/:id', authenticateToken, deleteProducto);

export default router;
