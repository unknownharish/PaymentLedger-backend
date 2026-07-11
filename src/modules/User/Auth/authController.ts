import type { NextFunction, Request, Response } from "express";
import { formatZodError } from "../../../utils/validation.helper.js";
import Env from "../../../env.js";

import {
  comparePassword,
  generateToken,
  hashPassword,
} from "../../../utils/helper.js";
import prisma from "../../../config/database.js";
import { DEFAULT_ACCOUNTS } from "../../../config/defaultAccount.js";

class AuthController {
  static async register(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { name, email, password } = req.body;

      const emailLowerCase = email.toLowerCase().trim();

      const existingUser = await prisma.user.findUnique({
        where: {
          email: emailLowerCase,
        },
      });

      if (existingUser) {
        res.status(400).json({
          errors: formatZodError({
            email: "User already exists.",
          }),
        });
        return;
      }

      const hashedPassword = await hashPassword(password);

      await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            name,
            email: emailLowerCase,
            password: hashedPassword,
          },
        });

        // map the user with the standard system accounts 
       await tx.account.createMany({
          data: DEFAULT_ACCOUNTS.map((account) => ({
            ...account,
            userId: user.id,
          })),
        });
      });

      res.status(201).json({
        message: "User registered successfully!",
      });
    } catch (error) {
      console.error("Error in registration:", error);
      next(error);
    }
  }

  static async login(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { email, password, meta_data } = req.body;
      const user = await prisma.user.findUnique({
        where: {
          email: email.toLowerCase().trim(),
        },
      });
      if (!user) {
        res
          .status(404)
          .json({ errors: formatZodError({ email: "Email does not exist" }) });
        return;
      }
      if (user.is_blocked) {
        res.status(422).json({
          errors: formatZodError({
            email: "User is blocked. ",
          }),
        });
        return;
      }

      if (!user.password) {
        res.status(422).json({
          errors: formatZodError({
            password: "Incorrect email address or password",
          }),
        });
        return;
      }
      const matchPassword = await comparePassword(password, user.password!);
      if (!matchPassword) {
        res.status(422).json({
          errors: formatZodError({
            password: "Incorrect email address or password",
          }),
        });
        return;
      }

      // Convert BigInt fields to Number for JWT and response
      const userId = typeof user.id === "bigint" ? Number(user.id) : user.id;
      // Create a new session for the user
      const session = await prisma.userSessions.create({
        data: {
          user_id: user.id,
          device: meta_data?.device || 'unknown',
          os: meta_data?.os||'unknown',
          expires_at: new Date(Date.now() + 23 * 60 * 60 * 1000),
        },
      });

      const jwtPayload = {
        id: userId,
        email: user.email,
        name: user.name,
        sessionId: session.id,
      };

      const token = generateToken(jwtPayload);

      // Prepare response data
      const responseData = {
        message: "Login successful",
        token,
        tokenExpiry: Date.now() + 23 * 60 * 60 * 1000,
        user: {
          id: userId,
          name: user.name,
          email: user.email,
        },
      };

      res.status(200).json(responseData);
    } catch (error) {
      next(error);
    }
  }
}

export default AuthController;
