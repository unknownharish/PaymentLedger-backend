import { Router, type RequestHandler } from "express";
import userRoutes from "./userRoute.js"
import apiRoutes from "./apiRoute.js"

const router = Router();

// router.use("/users", userRoutes as RequestHandler);
// router.use("/api", apiRoutes as RequestHandler);

export default router;
