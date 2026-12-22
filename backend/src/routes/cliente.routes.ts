import { Router } from 'express';
import { 
  getClientes, 
  createCliente, 
  updateCliente, 
  deleteCliente 
} from '../controllers/cliente.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas de clientes requieren estar autenticado
router.use(authenticateToken);

// Rutas CRUD
router.get('/', getClientes);
router.post('/', createCliente);
router.put('/:id', updateCliente);
router.delete('/:id', deleteCliente);

export default router;
