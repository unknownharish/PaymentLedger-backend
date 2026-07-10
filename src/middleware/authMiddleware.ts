import type { Request, Response, NextFunction } from "express";
import Env from "../env.js";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import prisma from "../config/database.js";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Authentication token is missing" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token as string,
      Env.JWT_SECRET as jwt.Secret,
    ) as JwtPayload;

    // ---- Session check (DB / Redis) ----

    const session = await prisma.userSessions.findFirst({
      where: {
        id: decoded.sessionId,
      },
      select: {
        id: true,
        user_id: true,
        expires_at: true,
      },
    });

    if (!session) {
      return res.status(401).json({ message: "Invalid session" });
    }

    // Properly parse expires_at as a Date (handles both Date objects and ISO strings)
    const expiresAt = new Date(session.expires_at);
    const now = new Date();

    if (isNaN(expiresAt.getTime())) {
      // Invalid date format
      return res.status(401).json({ message: "Invalid session expiry" });
    }

    if (expiresAt < now) {
      return res.status(401).json({ message: "Session expired" });
    }

    // ---- Attach user to request ----
    req.user = {
      id: decoded.id,
      email: decoded.email,
      roleId: decoded.roleId,
    };

    next();
  } catch (error) {
    console.error("Auth Error:", error);

    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: "Token expired" });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "Invalid token" });
    }

    return res.status(500).json({ message: "Authentication failed" });
  }
};
