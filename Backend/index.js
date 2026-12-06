import DataBaseConnection from "./Database/Database.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import admin from "./Routes/admin.route.js";
import user from "./Routes/user.routes.js";
import Form from "./Routes/form.routes.js";
import Notice from "./Routes/noticeboard.route.js";
import Contact from "./Routes/contact.route.js";

dotenv.config();

const app = express();
const corsOptions = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
];

app.use(express.json());
app.use(
  cors({
    origin: corsOptions,
    credentials: true,
  })
);

app.use("/media", express.static(path.resolve("media")));
app.use("/Admin", admin);
app.use("/user", user);
app.use("/form", Form);
app.use("/notice", Notice);
app.use("/contact", Contact);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

const port = process.env.PORT || 8000;
app.listen(port, () => {
  DataBaseConnection();
  console.log(`Server is Running on port ${port}`);
});
