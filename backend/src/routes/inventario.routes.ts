import { Router } from 'express';
import { registrarBaja, getEstadisticasInventario, getListaInventario, getFlujoMensual } from '../controllers/inventario.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas protegidas con authenticateToken
router.use(authenticateToken);

router.post('/baja/:id', registrarBaja);
router.get('/estadisticas', getEstadisticasInventario);
router.get('/flujo-mensual', getFlujoMensual);
router.get('/lista', getListaInventario);

export default router;
