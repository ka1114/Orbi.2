import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  dbUser?: typeof users.$inferSelect;
}

export const requireFirebaseAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No autenticado: falta el token de sesión.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'No autenticado: token vacío.' });
    return;
  }

  try {
    req.firebaseUser = await adminAuth.verifyIdToken(token);
    next();
    return;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Sesión inválida o expirada. Vuelve a iniciar sesión.' });
    return;
  }
};

export const requireDbUser = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.firebaseUser) {
    res.status(401).json({ error: 'No autenticado.' });
    return;
  }
  try {
    const found = await db
      .select()
      .from(users)
      .where(eq(users.uid, req.firebaseUser.uid))
      .limit(1);
    if (!found[0]) {
      res.status(404).json({ error: 'ONBOARDING_REQUIRED' });
      return;
    }
    req.dbUser = found[0];
    next();
    return;
  } catch (error) {
    console.error('Error loading db user:', error);
    res.status(500).json({ error: 'Error consultando el perfil de usuario.' });
    return;
  }
};

export const requireRole = (role: 'student' | 'lawyer') => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'No autenticado.' });
      return;
    }
    if (req.dbUser.role !== role) {
      res.status(403).json({
        error: `Acceso denegado: esta sección es exclusiva para ${role === 'lawyer' ? 'abogados y profesores' : 'estudiantes'}.`,
      });
      return;
    }
    next();
  };
};
