import { Response } from 'express';
import { PDFService } from '@/services/pdf.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';
import logger from '@/utils/logger';

export class PDFController {
  static generateAnimalHistoryPDF = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    try {
      const pdfBuffer = await PDFService.generateAnimalHistoryPDF(id, req.user.id);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="animal-history-${id}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);

      res.send(pdfBuffer);
    } catch (error) {
      logger.error('Error generating animal history PDF:', error);
      ApiResponseHelper.internalError(res, 'Failed to generate PDF');
    }
  });

  static testPDF = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    try {
      const pdfBuffer = await PDFService.testPDFGeneration();

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="test.pdf"');
      res.setHeader('Content-Length', pdfBuffer.length);

      res.send(pdfBuffer);
    } catch (error) {
      logger.error('Error generating test PDF:', error);
      ApiResponseHelper.internalError(res, 'Failed to generate test PDF');
    }
  });
}
