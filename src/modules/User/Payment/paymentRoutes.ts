import { Router } from "express";
import PaymentController from "./paymentController.js";
import { validate } from "../../../utils/validation.helper.js";
import { createPaymentSchema } from "../../../validation/payment.validation.js";

const router = Router();

router.get("/", PaymentController.getAll);

router.get("/:id", PaymentController.show);

router.post("/webhook", PaymentController.webhook);

export default router;