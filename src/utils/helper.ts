
import bcrypt from "bcrypt";
import Env from "../env.js";
import jwt from "jsonwebtoken";


// Compare the password with the hashed password
export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  const isPasswordMatch = await bcrypt.compare(password, hashedPassword);
  return isPasswordMatch;
};

export const generateToken = (
  payload: string | object | Buffer,
  expiryInDay?: number,
): string => {
  try {
    // Convert expiry from days to seconds (1 day = 86400 seconds)
    const expiryInSeconds: number = expiryInDay ? expiryInDay * 86400 : 86400; // Default to 1 day if not provided
    if (!Env.JWT_SECRET || typeof Env.JWT_SECRET !== "string") {
      throw new Error("JWT_SECRET is not defined or not a string");
    }
    const token = jwt.sign(payload, Env.JWT_SECRET, {
      expiresIn: expiryInSeconds,
    });
    return token;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const hashPassword = async (password: string): Promise<string> => {
  const saltRound = 10;
  const hashedPassword = await bcrypt.hash(String(password), saltRound);
  return hashedPassword;
};
