import { Router } from 'express';
import {
  getCategorias,
  createCategoria,
  updateCategoria,
  deleteCategoria
} from '../controllers/categoria.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Todas las operaciones de categorías requieren autenticación JWT
router.use(authenticateToken);

router.get('/', getCategorias);
router.post('/', createCategoria);
router.put('/:id', updateCategoria);
router.delete('/:id', deleteCategoria);

export default router;
