import { FinanceEntry, Prisma } from '@prisma/client';
import prisma from '@/config/database';
import { createError } from '@/middleware/error';
import { FinanceFilters, PaginationParams } from '@/types';

export class FinanceService {
  static async getFinanceEntries(
    userId: string,
    filters: FinanceFilters = {},
    pagination: PaginationParams = {}
  ) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.FinanceEntryWhereInput = {
      userId,
    };

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.dateFrom || filters.dateTo) {
      where.date = {};
      if (filters.dateFrom) {
        where.date.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.date.lte = filters.dateTo;
      }
    }

    const [entries, total] = await Promise.all([
      prisma.financeEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      prisma.financeEntry.count({ where }),
    ]);

    return { entries, total };
  }

  static async createFinanceEntry(
    userId: string,
    data: {
      type: 'income' | 'expense';
      amount: number;
      description: string;
      date: Date;
    }
  ) {
    const entry = await prisma.financeEntry.create({
      data: {
        ...data,
        userId,
      },
    });

    return entry;
  }

  static async updateFinanceEntry(
    entryId: string,
    userId: string,
    data: {
      type?: 'income' | 'expense';
      amount?: number;
      description?: string;
      date?: Date;
    }
  ) {
    // Verify entry exists and belongs to user
    const existingEntry = await prisma.financeEntry.findFirst({
      where: {
        id: entryId,
        userId,
      },
    });

    if (!existingEntry) {
      throw createError('Finance entry not found', 404);
    }

    const entry = await prisma.financeEntry.update({
      where: { id: entryId },
      data,
    });

    return entry;
  }

  static async deleteFinanceEntry(entryId: string, userId: string): Promise<void> {
    // Verify entry exists and belongs to user
    const entry = await prisma.financeEntry.findFirst({
      where: {
        id: entryId,
        userId,
      },
    });

    if (!entry) {
      throw createError('Finance entry not found', 404);
    }

    await prisma.financeEntry.delete({
      where: { id: entryId },
    });
  }

  static async getFinanceSummary(userId: string, filters: FinanceFilters = {}) {
    const where: Prisma.FinanceEntryWhereInput = {
      userId,
    };

    if (filters.dateFrom || filters.dateTo) {
      where.date = {};
      if (filters.dateFrom) {
        where.date.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.date.lte = filters.dateTo;
      }
    }

    const [incomeResult, expenseResult] = await Promise.all([
      prisma.financeEntry.aggregate({
        where: {
          ...where,
          type: 'income',
        },
        _sum: {
          amount: true,
        },
        _count: true,
      }),
      prisma.financeEntry.aggregate({
        where: {
          ...where,
          type: 'expense',
        },
        _sum: {
          amount: true,
        },
        _count: true,
      }),
    ]);

    const totalIncome = incomeResult._sum.amount || 0;
    const totalExpense = expenseResult._sum.amount || 0;
    const balance = Number(totalIncome) - Number(totalExpense);

    return {
      totalIncome: Number(totalIncome),
      totalExpense: Number(totalExpense),
      balance,
      incomeCount: incomeResult._count,
      expenseCount: expenseResult._count,
    };
  }

  static async getMonthlyReport(userId: string, year: number) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year + 1, 0, 1);

    const entries = await prisma.financeEntry.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    // Group by month
    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      monthName: new Date(year, index, 1).toLocaleString('pt-BR', { month: 'long' }),
      income: 0,
      expense: 0,
      balance: 0,
    }));

    entries.forEach(entry => {
      const month = entry.date.getMonth();
      const amount = Number(entry.amount);

      if (entry.type === 'income') {
        monthlyData[month].income += amount;
      } else {
        monthlyData[month].expense += amount;
      }
    });

    // Calculate balance for each month
    monthlyData.forEach(month => {
      month.balance = month.income - month.expense;
    });

    return monthlyData;
  }
}
