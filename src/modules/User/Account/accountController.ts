import type { NextFunction, Request, Response } from "express";
import prisma from "../../../config/database.js";
import { EntryType } from "../../../generated/prisma/enums.js";
import {
  buildPagination,
  getPagination,
} from "../../../utils/pagination.helper.js";

class AccountController {
  static async getAll(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {

      const { page, limit, skip } = getPagination(req.query);

      const where = {
        userId: req.user.id,
      };

      const [accounts, total] = await Promise.all([
        prisma.account.findMany({
          where,
          include: {
            entries: true,
          },
          orderBy: {
            createdAt: "asc",
          },
          skip,
          take: limit,
        }),
        prisma.account.count({
          where,
        }),
      ]);

      const response = accounts.map((account) => {
        const balanceCents = account.entries.reduce((total, entry) => {
          return entry.entryType === EntryType.DEBIT
            ? total + entry.amountCents
            : total - entry.amountCents;
        }, 0);

        return {
          id: account.id,
          code: account.code,
          name: account.name,
          type: account.type,
          currency: account.currency,
          balanceCents,
          createdAt: account.createdAt,
        };
      });

      res.status(200).json({
        message: "Accounts retrieved successfully.",
        data: response,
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

      const account = await prisma.account.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
        include: {
          entries: {
            include: {
              transaction: true,
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      });

      if (!account) {
        res.status(404).json({
          message: "Account not found.",
        });
        return;
      }

      const balance = account.entries.reduce((total, entry) => {
        return entry.entryType === EntryType.DEBIT
          ? total + entry.amountCents
          : total - entry.amountCents;
      }, 0);

      res.status(200).json({
        ...account,
        balanceCents: balance,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default AccountController;
