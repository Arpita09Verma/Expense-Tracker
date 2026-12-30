import { Router } from 'express';
import { prisma } from '../config/prisma';
import { requireAuth } from '../middleware/authMiddleware';
import { createCategorySchema } from '../validators/expenseValidator';

const router = Router();

// Apply requireAuth to ALL routes in this file
router.use(requireAuth);

// GET /api/categories
router.get('/', async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            where: { userId: req.user!.id },
            orderBy: { name: 'asc' },
        });
        res.json({ categories });
    } catch {
        res.status(500).json({ error: 'Failed to load categories' });
    }
});

// POST /api/categories
router.post('/', async (req, res) => {
    const parsed = createCategorySchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
        return;
    }

    try {
        const category = await prisma.category.create({
            data: {
                name: parsed.data.name,
                type: parsed.data.type,
                userId: req.user!.id, // ALWAYS take userId from the verified token, never req.body
            },
        });
        res.status(201).json({ category });
    } catch {
        res.status(500).json({ error: 'Failed to create category' });
    }
});

// DELETE /api/categories/:id
router.delete('/:id', async (req, res) => {
    try {
        const result = await prisma.category.deleteMany({
            where: {
                id: req.params.id,
                userId: req.user!.id, // Prevents deleting another user's category
            },
        });

        if (result.count === 0) {
            res.status(404).json({ error: 'Category not found' });
            return;
        }

        res.status(204).send();
    } catch {
        res.status(500).json({ error: 'Failed to delete category' });
    }
});

export default router;