import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as PaymentController from "../modules/Payment/v1/paymentController.js";

const route = Router();

route.post("/payment/v1", rateLimit, PaymentController.init);

export default route;

