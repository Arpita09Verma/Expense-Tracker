import { z } from 'zod';

export const createCategorySchema = z.object({
    name: z.string().trim().min(1, 'Name is required').max(50, 'Name too long'),
    type: z.enum(['INCOME', 'EXPENSE']), // Adjust to match your schema enum
});

export const createTransactionSchema = z.object({
    amountPaise: z
        .number()
        .int('Amount must be an integer in paise')
        .positive('Amount must be greater than zero')
        .max(100_000_000_00, 'Amount exceeds maximum limit'), // 10 crore INR safety cap
    note: z.string().trim().min(1).max(200).optional(),
    categoryId: z.string().uuid('Invalid category ID'), // Change to .cuid() or .min(1) if not using UUIDs
    date: z.coerce.date().optional(),
});