import { Router } from 'express';
import { AnimalController } from '@/controllers/animal.controller';
import { validateBody, validateQuery, validateParams } from '@/middleware/validation';
import { authenticate } from '@/middleware/auth';
import { uploadMultiple } from '@/middleware/upload';
import {
  createAnimalSchema,
  updateAnimalSchema,
  animalFiltersSchema,
  paginationSchema,
  idSchema,
} from '@/utils/validation';
import { z } from 'zod';
import { PDFController } from '@/controllers/pdf.controller';

const router = Router();

// All animal routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/animals:
 *   get:
 *     summary: Get all animals for authenticated user
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Items per page
 *       - in: query
 *         name: breedId
 *         schema:
 *           type: string
 *         description: Filter by breed ID
 *       - in: query
 *         name: sex
 *         schema:
 *           type: string
 *           enum: [male, female]
 *         description: Filter by sex
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in name, father, mother, progeny
 *     responses:
 *       200:
 *         description: Animals retrieved successfully
 */
router.get(
  '/',
  validateQuery(paginationSchema.merge(animalFiltersSchema)),
  AnimalController.getAnimals
);

/**
 * @swagger
 * /api/animals/{id}:
 *   get:
 *     summary: Get animal by ID
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     responses:
 *       200:
 *         description: Animal retrieved successfully
 *       404:
 *         description: Animal not found
 */
router.get(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  AnimalController.getAnimal
);

/**
 * @swagger
 * /api/animals:
 *   post:
 *     summary: Create a new animal
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - breedId
 *               - sex
 *             properties:
 *               name:
 *                 type: string
 *               breedId:
 *                 type: string
 *               sex:
 *                 type: string
 *                 enum: [male, female]
 *               birthDate:
 *                 type: string
 *                 format: date-time
 *               father:
 *                 type: string
 *               mother:
 *                 type: string
 *               progeny:
 *                 type: string
 *               photos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Animal created successfully
 */
router.post(
  '/',
  uploadMultiple('photos'),
  validateBody(createAnimalSchema),
  AnimalController.createAnimal
);

/**
 * @swagger
 * /api/animals/{id}:
 *   put:
 *     summary: Update animal
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               breedId:
 *                 type: string
 *               sex:
 *                 type: string
 *                 enum: [male, female]
 *               birthDate:
 *                 type: string
 *                 format: date-time
 *               father:
 *                 type: string
 *               mother:
 *                 type: string
 *               progeny:
 *                 type: string
 *               photos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Animal updated successfully
 *       404:
 *         description: Animal not found
 */
router.put(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  uploadMultiple('photos'),
  validateBody(updateAnimalSchema),
  AnimalController.updateAnimal
);

/**
 * @swagger
 * /api/animals/{id}:
 *   delete:
 *     summary: Delete animal
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     responses:
 *       200:
 *         description: Animal deleted successfully
 *       404:
 *         description: Animal not found
 */
router.delete(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  AnimalController.deleteAnimal
);

/**
 * @swagger
 * /api/animals/{id}/photos:
 *   post:
 *     summary: Upload photos for animal
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - photos
 *             properties:
 *               photos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Photos uploaded successfully
 *       404:
 *         description: Animal not found
 */
router.post(
  '/:id/photos',
  validateParams(z.object({ id: idSchema })),
  uploadMultiple('photos'),
  AnimalController.uploadPhotos
);

/**
 * @swagger
 * /api/animals/{id}/photos:
 *   delete:
 *     summary: Remove photo from animal
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - photoUrl
 *             properties:
 *               photoUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Photo removed successfully
 *       404:
 *         description: Animal or photo not found
 */
router.delete(
  '/:id/photos',
  validateParams(z.object({ id: idSchema })),
  validateBody(z.object({ photoUrl: z.string() })),
  AnimalController.removePhoto
);

/**
 * @swagger
 * /api/animals/{id}/history-pdf:
 *   get:
 *     summary: Generate PDF history for animal
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     responses:
 *       200:
 *         description: PDF generated successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Animal not found
 */
router.get(
  '/:id/history-pdf',
  validateParams(z.object({ id: idSchema })),
  PDFController.generateAnimalHistoryPDF
);

/**
 * @swagger
 * /api/test-pdf:
 *   get:
 *     summary: Test PDF generation
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Test PDF generated successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/test-pdf', PDFController.testPDF);

export default router;
