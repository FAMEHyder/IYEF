import express from "express";
import { sendMessage, getAllMessages, deleteMessage } from "../Controller/contact.controller.js";

const router = express.Router();

router.post("/send", sendMessage);
router.get("/all", getAllMessages);
router.delete("/:id", deleteMessage);

export default router;
