import { Router } from 'express';
import { FinanceController } from '@/controllers/finance.controller';
import { validateBody, validateQuery, validateParams } from '@/middleware/validation';
import { authenticate } from '@/middleware/auth';
import {
  createFinanceEntrySchema,
  updateFinanceEntrySchema,
  financeFiltersSchema,
  paginationSchema,
  idSchema,
} from '@/utils/validation';
import { z } from 'zod';

const router = Router();

// All finance routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/finances:
 *   get:
 *     summary: Get all finance entries for authenticated user
 *     tags: [Finances]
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
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *         description: Filter by type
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
 *         description: Finance entries retrieved successfully
 */
router.get(
  '/',
  validateQuery(paginationSchema.merge(financeFiltersSchema || z.object({}))),
  FinanceController.getFinanceEntries
);

/**
 * @swagger
 * /api/finances/summary:
 *   get:
 *     summary: Get finance summary
 *     tags: [Finances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: Finance summary retrieved successfully
 */
router.get('/summary', FinanceController.getFinanceSummary);

/**
 * @swagger
 * /api/finances/monthly-report:
 *   get:
 *     summary: Get monthly finance report
 *     tags: [Finances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Year for report
 *     responses:
 *       200:
 *         description: Monthly report retrieved successfully
 */
router.get('/monthly-report', FinanceController.getMonthlyReport);

/**
 * @swagger
 * /api/finances:
 *   post:
 *     summary: Create a new finance entry
 *     tags: [Finances]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *               - amount
 *               - date
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *               amount:
 *                 type: number
 *                 format: float
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Finance entry created successfully
 */
router.post(
  '/',
  validateBody(createFinanceEntrySchema || z.object({})),
  FinanceController.createFinanceEntry
);

/**
 * @swagger
 * /api/finances/{id}:
 *   put:
 *     summary: Update finance entry
 *     tags: [Finances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Finance entry ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *               amount:
 *                 type: number
 *                 format: float
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Finance entry updated successfully
 *       404:
 *         description: Finance entry not found
 */
router.put(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  validateBody(updateFinanceEntrySchema || z.object({})),
  FinanceController.updateFinanceEntry
);

/**
 * @swagger
 * /api/finances/{id}:
 *   delete:
 *     summary: Delete finance entry
 *     tags: [Finances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Finance entry ID
 *     responses:
 *       200:
 *         description: Finance entry deleted successfully
 *       404:
 *         description: Finance entry not found
 */
router.delete(
  '/:id',
  validateParams(z.object({ id: idSchema })),
  FinanceController.deleteFinanceEntry
);

export default router;
