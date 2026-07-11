import { Router } from "express";
import AccountController from "./accountController.js";

const router = Router();

router.get("/", AccountController.getAll);

router.get("/:id", AccountController.show);

export default router;