import { config } from "dotenv";
config();

const Env = {
  PORT: process.env.PORT,
  APP_ENV: process.env.APP_ENV,
  APP_URL: process.env.APP_URL,
  APP_NAME: process.env.APP_NAME,

  BULL_BOARD_ID: process.env.BULL_BOARD_ID,
  REDIS_HOST: process.env.REDIS_HOST,
  REDIS_PORT: process.env.REDIS_PORT,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,


  JWT_SECRET: process.env.JWT_SECRET,
}

export default Env;
