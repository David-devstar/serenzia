import { Router } from 'express';
import { register, login } from '../controllers/auth.controller';
import { requestPasswordReset, verifyCode, resetPassword } from '../controllers/passwordReset.controller';

const router = Router();

router.post('/register', register);
router.post('/login', login);

// Password recovery routes
router.post('/forgot-password', requestPasswordReset);
router.post('/verify-code', verifyCode);
router.post('/reset-password', resetPassword);

export default router;
