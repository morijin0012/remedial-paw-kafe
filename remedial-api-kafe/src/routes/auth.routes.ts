import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { QueryFailedError } from 'typeorm';
import { AppDataSource } from '../data-source';
import { User } from '../entity/User';
import { jwtSecret } from '../middleware/auth.middleware';

const router = Router();
const users = () => AppDataSource.getRepository(User);

function kredensial(body: Record<string, unknown> = {}) {
  return {
    email: typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '',
    password: typeof body?.password === 'string' ? body.password : ''
  };
}

router.post('/register', async (req, res) => {
  const { email, password } = kredensial(req.body);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6 || bcrypt.truncates(password)) {
    res.status(400).json({
      success: false, message: 'Gunakan email yang valid dan kata sandi minimal 6 karakter, maksimal 72 byte.'
    });
    return;
  }

  try {
    const user = await users().save(users().create({ email, password: await bcrypt.hash(password, 10) }));
    res.status(201).json({ success: true, message: 'Registrasi berhasil.', data: { id: user.id, email: user.email } });
  } catch (error) {
    if (error instanceof QueryFailedError && error.driverError.code === '23505') {
      res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
      return;
    }
    throw error;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = kredensial(req.body);
  if (!email || !password) {
    res.status(400).json({ success: false, message: 'Email dan kata sandi wajib diisi.' });
    return;
  }

  const user = await users().findOneBy({ email });
  if (!user || bcrypt.truncates(password) || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ success: false, message: 'Email atau kata sandi salah.' });
    return;
  }

  const profil = { id: user.id, email: user.email };
  const token = jwt.sign(profil, jwtSecret(), { algorithm: 'HS256', expiresIn: '1d' });
  res.json({ success: true, message: 'Login berhasil.', data: { token, user: profil } });
});

export default router;
