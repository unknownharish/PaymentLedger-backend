import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import userAuthRoutes from "../modules/User/Auth/authRoute.js";
import customerRoutes from "../modules/User/Customer/customerRoute.js";
const route = Router();

route.use("/auth", userAuthRoutes);

route.use(authenticate);

route.use("/customer", customerRoutes);
// route.use("/", payoutReportRoutes);



export default route;

