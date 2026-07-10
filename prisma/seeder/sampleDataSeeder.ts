import { PrismaClient } from "../../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import {USERS as userData} from "./data/userData.js";

import pkg from "pg";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({adapter});

export const run = async () => {
  try {
    await prisma.$transaction(async () => {
      // Delete existing USER 
      await prisma.users.deleteMany();

      for (const user of userData) {
        await prisma.users.upsert({
          where: { id: user.id },
          update: {
            name: user.name,
            email: user.email,
            password: user.password,
            address: user.address,
            phone: user.phone,
            status: user.status,
          },
          create: {
            name: user.name,
            email: user.email,
            password: user.password,
            address: user.address,
            phone: user.phone,
            status: user.status,
          },
        });
      }

    });
  } catch (error) {
    console.error("Error in seeding sample data seeder:", error);
  } finally {
    await prisma.$disconnect();
  }
};
