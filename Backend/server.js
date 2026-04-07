import "dotenv/config";
import express, { json } from "express";
import axios from "axios";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";

const app = express();
const port = 3000;

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
