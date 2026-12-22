import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    name?: string;
    role?: string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Si no se envía token, devolver 401
    res.status(401).json({ message: 'Acceso no autorizado. Inicia sesión para continuar.' });
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET || 'default_secret', (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ message: 'Sesión inválida o expirada. Por favor ingresa nuevamente.' });
      return;
    }
    req.user = decoded;
    next();
  });
};
