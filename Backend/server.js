import "dotenv/config";
import express, { json } from "express";
import axios from "axios";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import cors from "cors";
import exerciseRoute from "./routes/exerciseRoute.js";
import workoutRoute from "./routes/workoutRoute.js";

const app = express();
const port = process.env.PORT || 5000;

connectDB();
app.use(
  cors({
    origin: [
      "http://localhost:5137",
      "http://192.168.1.13:5137",
      "https://beserk-x.vercel.app",
    ],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api", exerciseRoute);
app.use("/api/workouts", workoutRoute);

app.listen(port, "0.0.0.0", () => {});
