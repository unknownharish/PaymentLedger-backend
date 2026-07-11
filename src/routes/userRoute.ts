import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import userAuthRoutes from "../modules/User/Auth/authRoute.js";
import customerRoutes from "../modules/User/Customer/customerRoute.js";
import accountRoutes from "../modules/User/Account/accountRoutes.js";
import ledgerRoutes from "../modules/User/Ledger/ledgerRoutes.js";
import invoiceRoutes from "../modules/User/Invoice/invoice.Route.js";
import InvoiceController from "../modules/User/Invoice/invoiceController.js";
import { apiLimiter } from "../config/rateLimit.js";

const route = Router();

route.use("/auth", userAuthRoutes);

// public getb invoice route for anyone access powered by rate limit
route.get("/invoice/:id", InvoiceController.show);

route.use(authenticate);

route.use("/customer", customerRoutes);
route.use("/account", accountRoutes);
route.use("/ledger", ledgerRoutes);
route.use("/invoice", invoiceRoutes);




export default route;

