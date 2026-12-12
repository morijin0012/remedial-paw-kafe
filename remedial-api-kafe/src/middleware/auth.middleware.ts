import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Isi JWT_SECRET pada .env backend.');
  return secret;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authorization = req.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Token tidak ditemukan. Silakan masuk dahulu.' });
    return;
  }

  try {
    jwt.verify(authorization.slice(7), jwtSecret(), { algorithms: ['HS256'] });
  } catch {
    res.status(401).json({ success: false, message: 'Token tidak valid atau sudah kedaluwarsa.' });
    return;
  }

  next();
}
