import express from "express";
import { seedFromCSV } from "../controllers/excercisecontroller.js";
import Exercise from "../models/exercise.js";

const router = express.Router();
const muscleGroups = {
  chest: ["Chest", "chest_clavicular_head"],

  back: [
    "Upper Back",
    "Lower Back",
    "Lats",
    "latissimus_dorsi",
    "trapezius",
    "infraspinatus",
    "teres_major",
    "teres_minor",
  ],

  arms: [
    "Biceps",
    "Triceps",
    "Forearms",
    "brachialis",
    "brachioradialis",
    "wrist_flexors",
    "wrist_extensors",
  ],

  shoulders: ["Shoulders", "deltoids", "deltoid_anterior", "deltoid_lateral"],

  legs: [
    "Quadriceps",
    "Hamstrings",
    "Calves",
    "gastrocnemius",
    "soleus",
    "tibias",
    "sartorius",
    "tensor_fasciae_femoris",
    "hip_adductors",
    "abductors",
  ],

  abs: ["Abdominals", "rectus_abdominis", "obliques", "serratus_anterior"],

  glutes: ["Glutes", "gluteus_maximus"],

  cardio: ["Cardio"],
};

router.get(
  "/seed-csv",
  (req, res, next) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  },
  seedFromCSV,
);

router.get("/exercises/:muscle", async (req, res) => {
  const { muscle } = req.params;

  try {
    const muscles = muscleGroups[muscle];

    const data = await Exercise.find({
      $and: [
        {
          primary_muscle: {
            $in: muscles.map((m) => new RegExp(`^${m}$`, "i")),
          },
        },
        {
          primary_muscle: { $not: /,/ }, // 🚀 exclude full body
        },
      ],
    }).limit(100);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
