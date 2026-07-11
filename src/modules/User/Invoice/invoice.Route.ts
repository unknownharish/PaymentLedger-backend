import { Router } from "express";
import InvoiceController from "./invoiceController.js";
import { createInvoiceSchema, updateInvoiceSchema } from "../../../validation/invoiceValidation.js";
import { validate } from "../../../utils/validation.helper.js";


const router = Router();

router.get("/", InvoiceController.getAll);

// router.get("/:id", InvoiceController.show);

router.post("/",validate(createInvoiceSchema),InvoiceController.create,);

router.put("/:id",validate(updateInvoiceSchema),InvoiceController.update,);

router.delete("/:id", InvoiceController.delete);

router.patch("/:id/send", InvoiceController.send);

export default router;