import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pkg from "pg";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";


const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({adapter});
// Get the directory name in an ES module environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const seederDir = path.resolve(__dirname, "./seeder");

async function runSeeder(seederName?: string) {
  try {
    if (seederName) {
      // If a specific seeder is provided, run only that file
      const { run } = await import(`./seeder/${seederName}`);
      await run();
      console.log(`✅ Successfully seeded ${seederName}`);
    } else {
      // No seeder name provided, run all seeders in the folder
      const seederFiles = fs
        .readdirSync(seederDir)
        .filter((file) => file.endsWith("Seeder.ts"));
      for (const file of seederFiles) {
        console.log(`-----Strted seeded ${file}`);
        const { run } = await import(`./seeder/${file.replace(".ts", "")}`);
        await run();
        console.log(`✅ Successfully seeded ${file}`);
      }
    }
  } catch (error) {
    console.error(`❌ Error during seeding:`, error);
  } finally {
    await prisma.$disconnect();
  }
}

const seederName = process.argv[2]; // Get seeder name from command-line arguments
runSeeder(seederName);
