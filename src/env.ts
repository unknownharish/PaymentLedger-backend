import { config } from "dotenv";
config();

class Env {
  static readonly PORT = process.env.PORT;
  static readonly APP_ENV = process.env.APP_ENV;
  static readonly APP_URL = process.env.APP_URL;
  static readonly APP_NAME = process.env.APP_NAME;
  
  static readonly BULL_BOARD_ID = process.env.BULL_BOARD_ID;

}

export default Env;
