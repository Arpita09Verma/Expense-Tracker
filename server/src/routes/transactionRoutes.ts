import { Router } from 'express';
import { prisma } from '../config/prisma';
import { requireAuth } from '../middleware/authMiddleware';
import { createTransactionSchema } from '../validators/expenseValidator';

const router = Router();
router.use(requireAuth);

// GET /api/transactions
router.get('/', async (req, res) => {
    try {
        const transactions = await prisma.transaction.findMany({
            where: { userId: req.user!.id },
            include: { category: { select: { id: true, name: true, type: true } } },
            orderBy: { date: 'desc' },
        });
        res.json({ transactions });
    } catch {
        res.status(500).json({ error: 'Failed to load transactions' });
    }
});

// POST /api/transactions
router.post('/', async (req, res) => {
    const parsed = createTransactionSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
        return;
    }

    try {
        // 1. Verify the category exists AND belongs to this user
        const category = await prisma.category.findFirst({
            where: {
                id: parsed.data.categoryId,
                userId: req.user!.id,
            },
            select: { id: true, type: true },
        });

        if (!category) {
            res.status(404).json({ error: 'Category not found' });
            return;
        }

        // 2. Create the transaction scoped to this user
        const transaction = await prisma.transaction.create({
            data: {
                amountPaise: parsed.data.amountPaise,
                type: category.type,
                note: parsed.data.note,
                date: parsed.data.date ?? new Date(),
                categoryId: category.id,
                userId: req.user!.id,
            },
        });

        res.status(201).json({ transaction });
    } catch {
        res.status(500).json({ error: 'Failed to create transaction' });
    }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
    try {
        const result = await prisma.transaction.deleteMany({
            where: {
                id: req.params.id,
                userId: req.user!.id,
            },
        });

        if (result.count === 0) {
            res.status(404).json({ error: 'Transaction not found' });
            return;
        }

        res.status(204).send();
    } catch {
        res.status(500).json({ error: 'Failed to delete transaction' });
    }
});

export default router;