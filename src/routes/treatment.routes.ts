import { Router } from 'express';
import { TreatmentController } from '@/controllers/treatment.controller';
import { validateBody, validateQuery, validateParams } from '@/middleware/validation';
import { authenticate } from '@/middleware/auth';
import {
  createTreatmentSchema,
  createTreatmentAllAnimalsSchema,
  updateTreatmentSchema,
  treatmentFiltersSchema,
  paginationSchema,
  idSchema,
} from '@/utils/validation';
import { z } from 'zod';

const router = Router();

// All treatment routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/treatments:
 *   get:
 *     summary: Get all treatments for authenticated user
 *     tags: [Treatments]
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
 *         name: animalId
 *         schema:
 *           type: string
 *         description: Filter by animal ID
 *       - in: query
 *         name: treatmentTypeId
 *         schema:
 *           type: string
 *         description: Filter by treatment type ID
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter from date
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter to date
 *     responses:
 *       200:
 *         description: Treatments retrieved successfully
 */
router.get(
  '/',
  validateQuery(paginationSchema.merge(treatmentFiltersSchema)),
  TreatmentController.getTreatments
);

/**
 * @swagger
 * /api/treatments/types:
 *   get:
 *     summary: Get all treatment types
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Treatment types retrieved successfully
 */
router.get('/types', TreatmentController.getTreatmentTypes);

/**
 * @swagger
 * /api/treatments:
 *   post:
 *     summary: Create a new treatment
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - animalId
 *               - treatmentTypeId
 *               - date
 *             properties:
 *               animalId:
 *                 type: string
 *               treatmentTypeId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Treatment created successfully
 */
router.post(
  '/',
  validateBody(createTreatmentSchema),
  TreatmentController.createTreatment
);

/**
 * @swagger
 * /api/treatments/all-animals:
 *   post:
 *     summary: Apply treatment to all animals
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - treatmentTypeId
 *               - date
 *             properties:
 *               treatmentTypeId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Treatment applied to all animals successfully
 */
router.post(
  '/all-animals',
  validateBody(createTreatmentAllAnimalsSchema),
  TreatmentController.createTreatmentForAllAnimals
);

/**
 * @swagger
 * /api/treatments/{id}:
 *   put:
 *     summary: Update treatment
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Treatment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               treatmentTypeId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Treatment updated successfully
 *       404:
 *         description: Treatment not found
 */
router.put(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  validateBody(updateTreatmentSchema),
  TreatmentController.updateTreatment
);

/**
 * @swagger
 * /api/treatments/{id}:
 *   delete:
 *     summary: Delete treatment
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Treatment ID
 *     responses:
 *       200:
 *         description: Treatment deleted successfully
 *       404:
 *         description: Treatment not found
 */
router.delete(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  TreatmentController.deleteTreatment
);

/**
 * @swagger
 * /api/animals/{animalId}/treatments:
 *   get:
 *     summary: Get treatments for specific animal
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: animalId
 *         required: true
 *         schema:
 *           type: string
 *         description: Animal ID
 *     responses:
 *       200:
 *         description: Treatments retrieved successfully
 *       404:
 *         description: Animal not found
 */
router.get(
  '/animals/:animalId',
  validateParams(z.object({ animalId: idSchema })),
  TreatmentController.getTreatmentsByAnimal
);

export default router;
