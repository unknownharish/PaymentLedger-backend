import { Router } from "express";
import CustomerController from "./customerController.js";
import {validate} from "../../../utils/validation.helper.js"
import { createCustomerSchema, updateCustomerSchema } from "../../../validation/customerValidation.js";


const router = Router();

router.get("/", CustomerController.getAll);

router.get("/:id", CustomerController.show);

router.post("/",validate(createCustomerSchema),CustomerController.create);

router.patch("/:id",validate(updateCustomerSchema),CustomerController.update);

router.delete("/:id", CustomerController.delete);

export default routerinv