import express from "express";
import {
  addNotice,
  getAllNotices,
  deleteNoticeById,
  deleteAllNotices,
} from "../Controller/noticeboard.controller.js";

const router = express.Router();

router.post("/AddToBoard", addNotice);
router.get("/GetFromBoard", getAllNotices);
router.delete("/DeleteFromBoard", deleteAllNotices);
router.delete("/:id", deleteNoticeById);

export default router;
