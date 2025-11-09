import { Response } from 'express';
import { FinanceService } from '@/services/finance.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class FinanceController {
  static getFinanceEntries = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { page, limit, type, dateFrom, dateTo } = req.query as any;

    const { entries, total } = await FinanceService.getFinanceEntries(
      req.user.id,
      {
        type,
        dateFrom: dateFrom ? new Date(dateFrom) : undefined,
        dateTo: dateTo ? new Date(dateTo) : undefined,
      },
      { page: parseInt(page) || 1, limit: parseInt(limit) || 10 }
    );

    ApiResponseHelper.paginated(
      res,
      entries,
      parseInt(page) || 1,
      parseInt(limit) || 10,
      total
    );
  });

  static createFinanceEntry = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { type, amount, description, date } = req.body;

    const entry = await FinanceService.createFinanceEntry(req.user.id, {
      type,
      amount,
      description,
      date: new Date(date),
    });

    ApiResponseHelper.created(res, entry, 'Finance entry created successfully');
  });

  static updateFinanceEntry = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const { type, amount, description, date } = req.body;

    const entry = await FinanceService.updateFinanceEntry(id, req.user.id, {
      type,
      amount,
      description,
      date: date ? new Date(date) : undefined,
    });

    ApiResponseHelper.success(res, entry, 'Finance entry updated successfully');
  });

  static deleteFinanceEntry = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    await FinanceService.deleteFinanceEntry(id, req.user.id);

    ApiResponseHelper.success(res, null, 'Finance entry deleted successfully');
  });

  static getFinanceSummary = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { dateFrom, dateTo } = req.query as any;

    const summary = await FinanceService.getFinanceSummary(req.user.id, {
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
    });

    ApiResponseHelper.success(res, summary);
  });

  static getMonthlyReport = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { year } = req.query as any;
    const reportYear = year ? parseInt(year) : new Date().getFullYear();

    const report = await FinanceService.getMonthlyReport(req.user.id, reportYear);

    ApiResponseHelper.success(res, report);
  });
}
