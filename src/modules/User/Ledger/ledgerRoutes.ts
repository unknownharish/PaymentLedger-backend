import { Router } from "express";
import LedgerController from "./ledgerController.js";

const router = Router();

router.get("/", LedgerController.getAll);

router.get("/:id", LedgerController.show);

export default router;