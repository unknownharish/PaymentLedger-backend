import Env from "../env.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pkg from "pg";
import { PrismaClient } from "../generated/prisma/client.js";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prismaBase = new PrismaClient({
  adapter,
  log: [
    {
      emit: "event",
      level: "query",
    },
  ],
});

let client: unknown = prismaBase;

if (Env.APP_ENV === "local") {
  prismaBase.$on("query", async (e) => {
    console.log("\x1b[33m Prisma Query logs.... \x1b[0m");
    console.info(`${e.query} ${e.params} took ${e.duration}`);
  });
}

const prismaWithExtensions = client as PrismaClient;

const prisma = prismaWithExtensions
 .$extends({
  query: {
    $allOperations: async ({ args, query }) => {
      const result = await query(args);

      return JSON.parse(
        JSON.stringify(result, (_, v) =>
          typeof v === "bigint" ? v.toString() : v
        )
      );
    },
  },
});

export default prisma;
