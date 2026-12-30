import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const token = req.cookies?.accessToken;

        if (!token || typeof token !== 'string') {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        // verifyAccessToken should verify HS256, expiration, and return the payload
        const payload = verifyAccessToken(token);

        // Adjust 'sub' or 'userId' depending on what you stored in signAccessToken
        const userId = payload.sub || payload.userId;

        if (!userId || typeof userId !== 'string') {
            res.status(401).json({ error: 'Invalid token payload' });
            return;
        }

        req.user = {
            id: userId,
        };

        next();
    } catch {
        // Catch expired tokens, tampered signatures, or malformed strings uniformly
        res.status(401).json({ error: 'Invalid or expired token' });
    }
};