import jwt from 'jsonwebtoken';
import { CookieOptions } from 'express';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;

export interface TokenPayload {
    userId: string;
}

export function signAccessToken(userId: string): string {
    return jwt.sign({ userId }, ACCESS_SECRET, {
        algorithm: 'HS256',
        expiresIn: '15m',
    });
}

export function verifyAccessToken(token: string): TokenPayload {
    // Pinning algorithms: ['HS256'] blocks "alg: none" signature-bypass attacks
    return jwt.verify(token, ACCESS_SECRET, {
        algorithms: ['HS256'],
    }) as TokenPayload;
}

export const accessCookieOptions: CookieOptions = {
    httpOnly: true, // Blocks JavaScript (document.cookie) from reading the token
    secure: process.env.NODE_ENV === 'production', // HTTPS-only in production
    sameSite: 'strict', // Prevents cross-site request forgery (CSRF)
    maxAge: 15 * 60 * 1000, // 15 minutes
};