import type { NextFunction, Request, Response } from "express";
import prisma from "../../../config/database.js";
import {
  buildPagination,
  getPagination,
} from "../../../utils/pagination.helper.js";
import {
  AccountType,
  EntryType,
  InvoiceStatus,
  PaymentStatus,
} from "../../../generated/prisma/enums.js";
import { ACCOUNT_CODES } from "../../../config/defaultAccount.js";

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
      const {
        invoice_id: invoiceId,
        amount: amountCents,
        payment_reference: paymentReference,
      } = req.body;

      // Idempotency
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

      // Invoice with successful payments
      const invoice = await prisma.invoice.findUnique({
        where: {
          id: invoiceId,
        },
        include: {
          depositAccount: true,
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

      if (invoice.status === InvoiceStatus.PAID) {
        res.status(400).json({
          message: "Invoice already paid.",
        });
        return;
      }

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

      // Merchant selected account (Bank/Cash)
      const depositAccount = invoice.depositAccount;

      if (!depositAccount) {
        res.status(400).json({
          message: "Deposit account not configured for this invoice.",
        });
        return;
      }

      if (depositAccount.type !== AccountType.ASSET) {
        res.status(400).json({
          message: "Invalid deposit account.",
        });
        return;
      }

      // Accounts Receivable
      const receivableAccount = await prisma.account.findFirst({
        where: {
          userId: invoice.userId,
          code: ACCOUNT_CODES.ACCOUNTS_RECEIVABLE,
        },
      });

      if (!receivableAccount) {
        res.status(400).json({
          message: "Accounts Receivable account not found.",
        });
        return;
      }

      const payment = await prisma.$transaction(async (tx) => {
        // Ledger Transaction
        const ledgerTransaction = await tx.ledgerTransaction.create({
          data: {
            reference: paymentReference,
            description: `Payment received for invoice ${invoice.invoiceNumber}`,
          },
        });

        // Payment Record
        const createdPayment = await tx.payment.create({
          data: {
            invoiceId: invoice.id,
            amountCents,
            paymentReference,
            transactionId: ledgerTransaction.id,
            status: PaymentStatus.SUCCESS,
            processedAt: new Date(),
          },
        });

        // Debit Bank/Cash
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTransaction.id,
            accountId: depositAccount.id,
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

        await tx.invoice.update({
          where: {
            id: invoice.id,
          },
          data: {
            status:
              totalPaid >= invoice.subtotalCents
                ? InvoiceStatus.PAID
                : InvoiceStatus.SENT,
          },
        });

        return createdPayment;
      });

      res.status(201).json({
        message: "Payment processed successfully.",
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default PaymentController;
