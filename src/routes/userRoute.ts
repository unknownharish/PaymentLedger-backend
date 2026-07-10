import { Router } from "express";
import userAuthRoutes from "../modules/User/Auth/authRoute.js";

const route = Router();

route.use("/auth", userAuthRoutes);

// route.use(authenticate);

// route.use("/", userCommonRoutes);
// route.use("/", payoutReportRoutes);



export default route;

