import { Redis } from "ioredis";
import Env from "../env.js";

// const redisConfiguration = {
//   host: Env.REDIS_HOST,
//   port: Number(Env.REDIS_PORT),
//   password: Env.REDIS_PASSWORD,
//   maxRetriesPerRequest: null,
// };


export const redis = new Redis(Env.REDIS_HOST!);
