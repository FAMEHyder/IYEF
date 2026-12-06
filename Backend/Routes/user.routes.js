import express from "express";
import Register, {
  login,
  getAllUsers,
  getUserById,
  deleteUser,
  createMarksheet,
  getMarksheetById,
  lookupMarksheet,
  getRegistrationById,
} from "../Controller/user.controller.js";

const router = express.Router();

router.post("/register", Register);
router.post("/login", login);
router.get("/getAllUsers", getAllUsers);
router.get("/users/:id", getUserById);
router.delete("/:id", deleteUser);
router.post("/marksheet/:userId", createMarksheet);
router.get("/lookup-result", lookupMarksheet);
router.get("/getresult/:marksheetId", getMarksheetById);
router.get("/getform/:registrationId", getRegistrationById);

export default router;
