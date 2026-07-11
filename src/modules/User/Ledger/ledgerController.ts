import type { NextFunction, Request, Response } from "express";
import prisma from "../../../config/database.js";
import {
  buildPagination,
  getPagination,
} from "../../../utils/pagination.helper.js";

class LedgerController {
  static async getAll(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { page, limit, skip } = getPagination(req.query);

      const where = {
        payment: {
          invoice: {
            userId: req.user.id,
          },
        },
      };

      const [transactions, total] = await Promise.all([
        prisma.ledgerTransaction.findMany({
          where,
          include: {
            entries: {
              include: {
                account: true,
              },
            },
            payment: {
              include: {
                invoice: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          skip,
          take: limit,
        }),
        prisma.ledgerTransaction.count({
          where,
        }),
      ]);

      res.status(200).json({
        message: "Transactions retrieved successfully.",
        data: transactions,
        meta: buildPagination(total, page, limit),
      });

    } catch (error) {
      next(error);
    }
  }

  static async show(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;

      const transaction = await prisma.ledgerTransaction.findFirst({
        where: {
          id: String(id),
          payment: {
            invoice: {
              userId: req.user.id,
            },
          },
        },
        include: {
          entries: {
            include: {
              account: true,
            },
          },
          payment: {
            include: {
              invoice: true,
            },
          },
        },
      });

      if (!transaction) {
        res.status(404).json({
          message: "Ledger transaction not found.",
        });
        return;
      }

      res.status(200).json(transaction);
    } catch (error) {
      next(error);
    }
  }
}

export default LedgerController;
