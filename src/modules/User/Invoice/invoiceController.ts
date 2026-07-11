import type { NextFunction, Request, Response } from "express";
import prisma from "../../../config/database.js";
import {
  AccountType,
  EntryType,
  InvoiceStatus,
} from "../../../generated/prisma/enums.js";
import {
  buildPagination,
  getPagination,
} from "../../../utils/pagination.helper.js";
import { ACCOUNT_CODES } from "../../../config/defaultAccount.js";

class InvoiceController {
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

      const [invoices, total] = await Promise.all([
        prisma.invoice.findMany({
          where,
          include: {
            customer: true,
            items: true,
            payments: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          skip,
          take: limit,
        }),
        prisma.invoice.count({
          where,
        }),
      ]);

      res.status(200).json({
        data: invoices,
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

      const invoice = await prisma.invoice.findFirst({
        where: {
          id: String(id),
          // userId: req.user.id,
        },
        include: {
          customer: true,
          items: true,
          payments: true,
        },
      });

      if (!invoice) {
        res.status(404).json({
          message: "Invoice not found.",
        });
        return;
      }

      res.status(200).json(invoice);
    } catch (error) {
      next(error);
    }
  }

  static async create(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { customerId, issueDate, dueDate, items, accountId } = req.body;

      const customer = await prisma.customer.findFirst({
        where: {
          id: customerId,
          userId: req.user.id,
        },
      });

      if (!customer) {
        res.status(404).json({
          message: "Customer not found.",
        });
        return;
      }

      // total sum
      const subtotalCents = items.reduce(
        (sum: number, item: any) => sum + item.quantity * item.unitPriceCents,
        0,
      );

      const invoice = await prisma.$transaction(async (tx) => {
        const depositAccount = await tx.account.findFirst({
          where: {
            id: accountId,
            userId: req.user.id,
          },
        });

        if (!depositAccount) {
          throw new Error("Deposit account not found.");
        }

        if (depositAccount.type !== AccountType.ASSET) {  // only bank type selected
          throw new Error(
            "Invoice payments can only be deposited into Asset accounts.",
          );
        }

        // set invoice to draft
        const createdInvoice = await tx.invoice.create({
          data: {
            invoiceNumber: `INV-${Date.now()}`,
            userId: req.user.id,
            customerId,
            issueDate: new Date(issueDate),
            dueDate: new Date(dueDate),
            subtotalCents,
            status: InvoiceStatus.DRAFT,
            depositAccountId: accountId,
          },
        });

        await tx.invoiceItem.createMany({
          data: items.map((item: any) => ({
            invoiceId: createdInvoice.id,
            description: item.description,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            lineTotalCents: item.quantity * item.unitPriceCents,
          })),
        });

        // fetched account
        const accountsReceivable = await tx.account.findFirst({
          where: {
            userId: req.user.id,
            code: ACCOUNT_CODES.ACCOUNTS_RECEIVABLE, // Accounts Receivable
          },
        });

        const revenueAccount = await tx.account.findFirst({
          where: {
            userId: req.user.id,
            code: ACCOUNT_CODES.REVENUE, // Revenue
          },
        });

        if (!accountsReceivable || !revenueAccount) {
          throw new Error("Required ledger accounts not found.");
        }

        // create ledger
        const ledgerTransaction = await tx.ledgerTransaction.create({
          data: {
            reference: `INV-${createdInvoice.invoiceNumber}`,
            description: `Invoice ${createdInvoice.invoiceNumber} created`,
          },
        });

        // credit entry
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTransaction.id,
            accountId: accountsReceivable.id,
            entryType: EntryType.DEBIT,
            amountCents: subtotalCents,
          },
        });

        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTransaction.id,
            accountId: revenueAccount.id,
            entryType: EntryType.CREDIT,
            amountCents: subtotalCents,
          },
        });
        return createdInvoice;
      });

      res.status(201).json({
        message: "Invoice created successfully.",
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await prisma.invoice.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
      });

      if (!invoice) {
        res.status(404).json({
          message: "Invoice not found.",
        });
        return;
      }

      const updatedInvoice = await prisma.invoice.update({
        where: {
          id: String(id),
        },
        data: req.body,
      });

      res.status(200).json({
        message: "Invoice updated successfully.",
        data: updatedInvoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await prisma.invoice.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
      });

      if (!invoice) {
        res.status(404).json({
          message: "Invoice not found.",
        });
        return;
      }

      await prisma.invoice.delete({
        where: {
          id: String(id),
        },
      });

      res.status(200).json({
        message: "Invoice deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  static async send(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await prisma.invoice.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
      });

      if (!invoice) {
        res.status(404).json({
          message: "Invoice not found.",
        });
        return;
      }

      if (invoice.status !== InvoiceStatus.DRAFT) {
        res.status(400).json({
          message: "Only draft invoices can be sent.",
        });
        return;
      }

      const updatedInvoice = await prisma.invoice.update({
        where: {
          id: String(id),
        },
        data: {
          status: InvoiceStatus.SENT,
        },
      });

      res.status(200).json({
        message: "Invoice sent successfully.",
        data: updatedInvoice,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default InvoiceController;
