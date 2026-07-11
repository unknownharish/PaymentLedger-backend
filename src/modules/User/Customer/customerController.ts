import type { NextFunction, Request, Response } from "express";
import prisma from "../../../config/database.js";
import {
  buildPagination,
  getPagination,
} from "../../../utils/pagination.helper.js";

class CustomerController {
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

      const [customers, total] = await Promise.all([
        prisma.customer.findMany({
          where,
          orderBy: {
            createdAt: "desc",
          },
          skip,
          take: limit,
        }),
        prisma.customer.count({
          where,
        }),
      ]);

      res.status(200).json({
        message: "Customers retrieved successfully.",
        data: customers,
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

      const customer = await prisma.customer.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
      });

      if (!customer) {
        res.status(404).json({
          message: "Customer not found.",
        });
        return;
      }

      res.status(200).json({
        message: "Customer retrieved successfully.",
        data: customer,
      });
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
      const { name, email } = req.body;

      console.log("req.bidy",req.body)
      const existingCustomer = await prisma.customer.findFirst({
        where: {
          userId: Number(req.user.id),
          email: email.toLowerCase().trim(),
        },
      });

      if (existingCustomer) {
        res.status(400).json({
          message: "Customer already exists.",
        });
        return;
      }

      const customer = await prisma.customer.create({
        data: {
          name,
          email: email.toLowerCase().trim(),
          userId: Number(req.user.id),
        },
      });

      res.status(201).json({
        message: "Customer created successfully.",
        // data: customer,
      });
    } catch (error) {
      console.log("Error in creating customer:", error);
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
      const { name, email } = req.body;

      const customer = await prisma.customer.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
      });

      if (!customer) {
        res.status(404).json({
          message: "Customer not found.",
        });
        return;
      }

      const updatedCustomer = await prisma.customer.update({
        where: {
          id: String(id),
        },
        data: {
          ...(name && { name }),
          ...(email && { email: email.toLowerCase().trim() }),
        },
      });

      res.status(200).json({
        message: "Customer updated successfully.",
        data: updatedCustomer,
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

      const customer = await prisma.customer.findFirst({
        where: {
          id: String(id),
          userId: req.user.id,
        },
      });

      if (!customer) {
        res.status(404).json({
          message: "Customer not found.",
        });
        return;
      }

      await prisma.customer.delete({
        where: {
          id: String(id),
        },
      });

      res.status(200).json({
        message: "Customer deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export default CustomerController;
