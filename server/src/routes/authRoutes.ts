import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { hashPassword, verifyPassword } from '../utils/argon';
import { signAccessToken, accessCookieOptions } from '../utils/jwt';
import { registerSchema, loginSchema } from '../validators/authValidator';

const router = Router();

// Pre-computed dummy Argon2id hash used when an email doesn't exist on login
// (prevents attackers from timing responses to discover registered emails)
const DUMMY_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$c29tZXJhbmRvbXNhbHQxMjM$8f2V+5x4lP1j9z0K3mN7qR2wT5yU8iO0pA3sD6fG9hJ';

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { name, email, password } = parsed.data;

  // Hash password BEFORE checking if email exists so both paths take similar time
  const passwordHash = await hashPassword(password);

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, createdAt: true }, // Never select passwordHash!
  });

  const token = signAccessToken(user.id);
  res.cookie('accessToken', token, accessCookieOptions);
  res.status(201).json({ user });
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid credentials' });
    return;
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always run Argon2 verification (using DUMMY_HASH if user is missing)
  // so login response time is consistent and doesn't leak whether the email exists
  const hashToVerify = user ? user.passwordHash : DUMMY_HASH;
  const isValid = await verifyPassword(hashToVerify, password);

  if (!user || !isValid) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = signAccessToken(user.id);
  res.cookie('accessToken', token, accessCookieOptions);
  res.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// POST /api/auth/logout
router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie('accessToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  res.json({ message: 'Logged out successfully' });
});

export default router;
import { requireAuth } from '../middleware/authMiddleware';

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        createdAt: true,
        // Explicitly select ONLY safe fields. Never return passwordHash!
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user });
  } catch {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});