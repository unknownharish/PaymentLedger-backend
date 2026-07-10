import type { NextFunction, Request, Response } from "express";
import prisma from "../../../config/database.js";
import {
  buildPagination,
  getPagination,
} from "../../../utils/pagination.helper.js";
import { AccountType, EntryType, PaymentStatus } from "../../../generated/prisma/enums.js";

class PaymentController {
  static async getAll(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { page, limit, skip } = getPagination(req.query);
      const where = {
        invoice: {
          userId: req.user.id,
        },
      };

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          include: {
            invoice: true,
            transaction: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          skip,
          take: limit,
        }),
        prisma.payment.count({
          where,
        }),
      ]);

      res.status(200).json({
        message: "Payments retrieved successfully.",
        data: payments,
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

      const payment = await prisma.payment.findFirst({
        where: {
          id: String(id),
          invoice: {
            userId: req.user.id,
          },
        },
        include: {
          invoice: true,
          transaction: {
            include: {
              entries: {
                include: {
                  account: true,
                },
              },
            },
          },
        },
      });

      if (!payment) {
        res.status(404).json({
          message: "Payment not found.",
        });
        return;
      }

      res.status(200).json(payment);
    } catch (error) {
      next(error);
    }
  }

  static async webhook(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { invoiceId, accountId, amountCents, paymentReference } = req.body;

      // Check duplicate payment 
      const existingPayment = await prisma.payment.findUnique({
        where: {
          paymentReference,
        },
      });

      if (existingPayment) {
        res.status(400).json({
          message: "Payment already processed.",
        });
        return;
      }

      // Get invoice and inner join with already payments 
      const invoice = await prisma.invoice.findFirst({
        where: {
          id: invoiceId,
          userId: req.user.id,
        },
        include: {
          payments: {
            where: {
              status: PaymentStatus.SUCCESS,
            },
          },
        },
      });

      if (!invoice) {
        res.status(404).json({
          message: "Invoice not found.",
        });
        return;
      }

      if (invoice.status === PaymentStatus.PAID) {
        res.status(400).json({
          message: "Invoice already paid.",
        });
        return;
      }

      // Calculate already paid amount
      const paidAmount = invoice.payments.reduce(
        (sum, payment) => sum + payment.amountCents,
        0,
      );

      const remainingAmount = invoice.subtotalCents - paidAmount;

      if (amountCents > remainingAmount) {
        res.status(400).json({
          message: "Payment amount exceeds remaining invoice amount.",
        });
        return;
      }

      // Verify selected debit account belongs to merchant
      const debitAccount = await prisma.account.findFirst({
        where: {
          id: accountId,
          userId: req.user.id,
        },
      });

      if (!debitAccount) {
        res.status(404).json({
          message: "Account not found.",
        });
        return;
      }

      if (debitAccount.type !== AccountType.ASSET) {
        res.status(400).json({
          message: "Payment can only be received into asset accounts.",
        });
        return;
      }

      // Find Accounts Receivable account
      const receivableAccount = await prisma.account.findFirst({
        where: {
          userId: req.user.id,
          type: AccountType.ASSET,
        },
      });

      if (!receivableAccount) {
        res.status(400).json({
          message: "Accounts Receivable account not found.",
        });
        return;
      }

      const result = await prisma.$transaction(async (tx) => {
        // Create ledger transaction
        const ledgerTransaction = await tx.ledgerTransaction.create({
          data: {
            reference: paymentReference,
            description: `Payment received for invoice ${invoice.invoiceNumber}`,
          },
        });

        // Create payment
        const payment = await tx.payment.create({
          data: {
            invoiceId,
            amountCents,
            paymentReference,
            status: PaymentStatus.SUCCESS,
            transactionId: ledgerTransaction.id,
            processedAt: new Date(),
          },
        });

        // Debit selected account
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTransaction.id,

            accountId: debitAccount.id,

            entryType: EntryType.DEBIT,

            amountCents,
          },
        });

        // Credit Accounts Receivable
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTransaction.id,

            accountId: receivableAccount.id,

            entryType: EntryType.CREDIT,

            amountCents,
          },
        });

        const totalPaid = paidAmount + amountCents;

        // Mark invoice paid
        if (totalPaid === invoice.subtotalCents) {
          await tx.invoice.update({
            where: {
              id: invoice.id,
            },
            data: {
              status: PaymentStatus.PAID,
            },
          });
        }

        return payment;
      });

      res.status(201).json({
        message: "Payment processed successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default PaymentController;
