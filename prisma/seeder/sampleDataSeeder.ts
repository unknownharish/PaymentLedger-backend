import { PrismaClient } from "../../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { USERS as userData } from "./data/userData.js";

import pkg from "pg";
import { DEFAULT_ACCOUNTS } from "../../src/config/defaultAccount.js";
import { hashPassword } from "../../src/utils/helper.js";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export const run = async () => {
  try {
    await prisma.$transaction(async () => {
      // Delete existing USER
      await prisma.user.deleteMany();

      for (const user of userData) {
        const dbUser = await prisma.user.upsert({
          where: {
            email: user.email.toLowerCase().trim(),
          },
          update: {
            name: user.name,
            email: user.email.toLowerCase().trim(),
            password: await hashPassword(user.password),
            is_blocked: user.is_blocked,
            unique_id: user.unique_id,
            entity_type: user.entity_type,
            created_at: user.created_at,
            updated_at: user.updated_at,
          },
          create: {
            name: user.name,
            email: user.email.toLowerCase().trim(),
            password: await hashPassword(user.password),
            is_blocked: user.is_blocked,
            unique_id: user.unique_id,
            entity_type: user.entity_type,
            created_at: user.created_at,
            updated_at: user.updated_at,
          },
        });

        await prisma.account.createMany({
          data: DEFAULT_ACCOUNTS.map((account) => ({
            ...account,
            userId: dbUser.id,
          })),
          skipDuplicates: true,
        });
      }
    });
  } catch (error) {
    console.error("Error in seeding sample data seeder:", error);
  } finally {
    await prisma.$disconnect();
  }
};
