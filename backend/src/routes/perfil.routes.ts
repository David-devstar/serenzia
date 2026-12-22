import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import {
  getPerfil,
  updateDatosPersonales,
  updateVisibilidadPublica,
  updateEmpresa,
  addTrabajador,
  deleteTrabajador
} from '../controllers/perfil.controller';

const router = Router();

router.use(authenticateToken);

router.get('/', getPerfil);
router.put('/personal', updateDatosPersonales);
router.patch('/personal/visibilidad', updateVisibilidadPublica);
router.put('/personal/visibilidad', updateVisibilidadPublica);
router.put('/empresa', updateEmpresa);
router.post('/trabajadores', addTrabajador);
router.delete('/trabajadores/:id', deleteTrabajador);

export default router;
