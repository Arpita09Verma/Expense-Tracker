import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { prisma } from './config/prisma';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Security headers & CORS
app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true,
    })
);

// Parse JSON bodies (capped at 10 KB against memory-exhaustion attacks) & cookies
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Health check route (verifies Express + PostgreSQL connection)
app.get('/api/health', async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'ok', database: 'connected' });
    } catch {
        res.status(503).json({ status: 'error', database: 'disconnected' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});