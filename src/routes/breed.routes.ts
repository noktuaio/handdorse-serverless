import { Router } from 'express';
import { BreedController } from '@/controllers/breed.controller';
import { authenticate } from '@/middleware/auth';
import { validateParams } from '@/middleware/validation';
import { z } from 'zod';
import { idSchema } from '@/utils/validation';

const router = Router();

// All breed routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/breeds:
 *   get:
 *     summary: Get all breeds
 *     tags: [Breeds]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Breeds retrieved successfully
 */
router.get('/', BreedController.getBreeds);

/**
 * @swagger
 * /api/breeds/{id}:
 *   get:
 *     summary: Get breed by ID
 *     tags: [Breeds]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Breed ID
 *     responses:
 *       200:
 *         description: Breed retrieved successfully
 *       404:
 *         description: Breed not found
 */
router.get(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  BreedController.getBreed
);

export default router;
