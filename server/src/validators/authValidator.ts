import { z } from 'zod';

const COMMON_PASSWORDS = new Set([
    'password123',
    '1234567890',
    'qwerty12345',
    'admin12345',
    'welcome123',
]);

export const registerSchema = z
    .object({
        name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
        email: z.string().trim().toLowerCase().email('Invalid email address').max(255),
        password: z
            .string()
            .min(10, 'Password must be at least 10 characters')
            .max(128)
            .regex(/[A-Z]/, 'Password must contain an uppercase letter')
            .regex(/[a-z]/, 'Password must contain a lowercase letter')
            .regex(/[0-9]/, 'Password must contain a number')
            .regex(/[^A-Za-z0-9]/, 'Password must contain a special character')
            .refine((val) => !COMMON_PASSWORDS.has(val.toLowerCase()), 'Password is too common'),
    })
    .strict(); // Rejects any extra/unexpected fields (prevents mass assignment)

export const loginSchema = z
    .object({
        email: z.string().trim().toLowerCase().email().max(255),
        password: z.string().min(1).max(128),
    })
    .strict();