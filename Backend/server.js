import "dotenv/config";
import express, { json } from "express";
import axios from "axios";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import cors from "cors";
import exerciseRoute from "./routes/exerciseRoute.js";
import workoutRoute from "./routes/workoutRoute.js";
import macrosRoute from "./routes/macros.js";
import helmet from "helmet";
import socialRoutes from "./routes/social.js";
import routineRoutes from "./routes/routines.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());

app.use(
  cors({
    origin: [
      "http://localhost:5137",
      "http://192.168.1.10:5137",
      "https://beserk-x.vercel.app",
    ],
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.send("Backend running");
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api", exerciseRoute);
app.use("/api/workouts", workoutRoute);
app.use("/api/macros", macrosRoute);
app.use("/api/social", socialRoutes);
app.use("/api/routines", routineRoutes);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(port);
  } catch (err) {
    console.error(err);
  }
};

startServer();
