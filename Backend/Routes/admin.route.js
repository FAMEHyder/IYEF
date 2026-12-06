import express from "express";
import Register, { login, getAdminById } from "../Controller/admin.controller.js";

const router = express.Router();

router.post("/register", Register);
router.post("/login", login);
router.get("/profile/:id", getAdminById);

export default router;
