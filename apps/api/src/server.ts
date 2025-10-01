import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.ALLOWED_ORIGINS?.split(',') || ['*'] },
});
const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use('/uploads', express.static('uploads'));

// Simple audit logger
app.use((req, _res, next) => {
  console.log(`[AUDIT] ${req.method} ${req.path}`);
  next();
});

// File uploads
const upload = multer({ dest: 'uploads/' });

// Auth helpers
type JwtPayload = { userId: string; role: string };
const signAccess = (payload: JwtPayload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'dev', { expiresIn: '15m' });
const signRefresh = (payload: JwtPayload) =>
  jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET || 'dev', { expiresIn: '7d' });

const authenticate = (req: any, res: any, next: any) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Missing token' });
  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Rate limiter
const limiter = rateLimit({ windowMs: 60_000, max: 100 });
app.use('/api/', limiter);

// Auth routes
const RegisterSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
app.post('/api/auth/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);
  const { email, password } = parsed.data;
  const argon2 = await import('argon2');
  const passwordHash = await argon2.default.hash(password);
  try {
    const user = await prisma.user.create({ data: { email, passwordHash, role: 'PATIENT' as any } });
    const tokens = { accessToken: signAccess({ userId: user.id, role: user.role }), refreshToken: signRefresh({ userId: user.id, role: user.role }) };
    return res.json({ user: { id: user.id, email: user.email, role: user.role }, ...tokens });
  } catch (e) {
    return res.status(409).json({ error: 'Email already exists' });
  }
});

const LoginSchema = z.object({ email: z.string().email(), password: z.string() });
app.post('/api/auth/login', async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);
  const { email, password } = parsed.data;
  const argon2 = await import('argon2');
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await argon2.default.verify(user.passwordHash, password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const tokens = { accessToken: signAccess({ userId: user.id, role: user.role }), refreshToken: signRefresh({ userId: user.id, role: user.role }) };
  return res.json({ user: { id: user.id, email: user.email, role: user.role }, ...tokens });
});

app.post('/api/auth/refresh', async (req, res) => {
  const token = req.body?.refreshToken;
  if (!token) return res.status(400).json({ error: 'Missing refreshToken' });
  try {
    const data = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET || 'dev') as JwtPayload;
    const accessToken = signAccess({ userId: data.userId, role: data.role });
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// Demo auth route for prototype
app.post('/api/auth/demo', async (_req, res) => {
  let user = await prisma.user.findUnique({ where: { email: 'demo@mindgarden.local' } });
  if (!user) {
    user = await prisma.user.create({ data: { email: 'demo@mindgarden.local', passwordHash: 'demo', role: 'PATIENT' as any } });
    await prisma.patientData.create({ data: { userId: user.id, diagnosis: 'Demo' } });
  }
  const tokens = { accessToken: signAccess({ userId: user.id, role: user.role }), refreshToken: signRefresh({ userId: user.id, role: user.role }) };
  const patient = await prisma.patientData.findUnique({ where: { userId: user.id } });
  return res.json({ user: { id: user.id, email: user.email, role: user.role }, patientId: patient?.id, ...tokens });
});

// Patients
app.get('/api/patients', authenticate, async (_req, res) => {
  const patients = await prisma.patientData.findMany({ include: { user: true } });
  return res.json(patients);
});

app.get('/api/patients/:id/timeline', authenticate, async (req, res) => {
  const id = req.params.id;
  const [voice, motion, meds] = await Promise.all([
    prisma.voiceSample.findMany({ where: { patientId: id }, orderBy: { timestamp: 'desc' } }),
    prisma.motionSession.findMany({ where: { patientId: id }, orderBy: { timestamp: 'desc' } }),
    prisma.medicationPlan.findMany({ where: { patientId: id } }).catch(() => []),
  ]);
  return res.json({ voice, motion, meds });
});

// Voice analyze (proxy to service and record)
app.post('/api/voice/analyze', authenticate, upload.single('audio'), async (req, res) => {
  // Demo: store a VoiceSample record and emit WS update
  const sample = await prisma.voiceSample.create({
    data: {
      patientId: req.body.patientId,
      audioUrl: `/uploads/${req.file?.filename}`,
      duration: Number(req.body.duration || 5),
      riskScore: Math.random(),
      pitch: 200 + Math.random() * 50,
    },
  });
  io.to(`patient:${req.body.patientId}`).emit('patientUpdate', { type: 'voice', sample });
  return res.json({ sample, analysis: { parkinsons_risk: sample.riskScore } });
});

// Motion analyze (stub)
app.post('/api/motion/analyze', authenticate, upload.single('video'), async (req, res) => {
  const session = await prisma.motionSession.create({
    data: {
      patientId: req.body.patientId,
      exerciseType: req.body.exerciseType || 'squat',
      duration: Number(req.body.duration || 60),
      repetitions: Number(req.body.repetitions || 10),
      accuracy: 0.8 + Math.random() * 0.2,
      rangeOfMotion: { knee: 110 + Math.random() * 10 },
      tremorDetected: Math.random() > 0.8,
      videoUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
    },
  });
  io.to(`patient:${req.body.patientId}`).emit('patientUpdate', { type: 'motion', session });
  return res.json({ session });
});

// Medication verify (stub)
app.post('/api/medication/verify', authenticate, async (req, res) => {
  return res.json({ verified: true, batchNumber: 'BATCH-123', authenticityScore: 0.98 });
});

// Analytics
app.get('/api/analytics/dashboard', authenticate, async (_req, res) => {
  const [patients, voiceCount, motionCount] = await Promise.all([
    prisma.patientData.count(),
    prisma.voiceSample.count(),
    prisma.motionSession.count(),
  ]);
  return res.json({ patients, voiceCount, motionCount, alertsToday: Math.floor(Math.random() * 5) });
});

// Health
app.get('/health', (_req, res) => res.json({ ok: true }));

// WS
io.on('connection', (socket) => {
  const token = socket.handshake.auth?.token as string | undefined;
  try {
    if (token) jwt.verify(token, process.env.JWT_SECRET || 'dev');
  } catch {
    socket.disconnect(true);
    return;
  }
  socket.on('subscribePatient', (patientId: string) => {
    socket.join(`patient:${patientId}`);
  });
});

const PORT = Number(process.env.PORT || 3000);
httpServer.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

