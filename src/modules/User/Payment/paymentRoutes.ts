import { Router } from "express";
import PaymentController from "./paymentController.js";
import { validate } from "../../../utils/validation.helper.js";
import { authenticate } from "../../../middleware/authMiddleware.js";

const router = Router();

router.post("/webhook", PaymentController.webhook);


//protected routes
router.use(authenticate);
router.get("/", PaymentController.getAll);

router.get("/:id", PaymentController.show);


export default router;