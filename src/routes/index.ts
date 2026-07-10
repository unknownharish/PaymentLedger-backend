import { Router, type RequestHandler } from "express";
import userRoutes from "./userRoute.js"
import paymentRoutes from "../modules/User/Payment/paymentRoutes.js"
const router = Router();

router.use("/users", userRoutes as RequestHandler);
router.use("/payments", paymentRoutes as RequestHandler);

export default router;
