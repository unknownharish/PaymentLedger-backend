import { Router, type RequestHandler } from "express";
import userRoutes from "./userRoute.js"

const router = Router();

router.use("/users", userRoutes as RequestHandler);
export default router;
