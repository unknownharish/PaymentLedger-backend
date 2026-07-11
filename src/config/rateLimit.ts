import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "./redis.js"


// Redis limit store configuration
const redisStore = (prefix: string) =>
  new RedisStore({
    sendCommand: (...args: [string, ...string[]]) => redis.call(...args) as any,
    prefix: `${prefix}`,
  });


export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 500,
  standardHeaders: "draft-7",
  store: redisStore("api-limitter"),
  legacyHeaders: false,
  // keyGenerator: (req) => {
  //   return req.user?.id.toString() || req?.ip;
  // },
  handler: function (req, res) {
    res.status(429).json({
      message: "Too many requests, please try again later.",
    });
  },
});