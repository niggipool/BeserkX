import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import router from "./auth.js";
import { createWorkout, getWorkout } from "../controllers/workoutcontroller.js";

const app = express.Router();

router.post("/",authMiddleware,createWorkout);
router.get("/",authMiddleware, getWorkout);

export default router;
