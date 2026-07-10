import { Router } from "express";

import AuthController from "./authController.js";

import { authenticate } from "../../../middleware/authMiddleware.js";
import {validate} from "../../../utils/validation.helper.js"

import {
  loginSchema,
  registrationSchema,
} from "../../../validation/authValidation.js";

const router = Router();

router.post("/register", validate(registrationSchema), AuthController.register);
router.post("/login", validate(loginSchema), AuthController.login);


export default router;
