import express from "express";
import Macros from "../models/macros.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

const getToday = () => new Date().toISOString().split("T")[0];

router.get("/today", authMiddleware, async (req, res) => {
  try {
    const { start, end } = getTodayRange();
    console.log(start, end);

    const macros = await Macros.findOne({
      user: req.user._id,
      date: {
        $gte: start,
        $lte: end,
      },
    });

    res.json(macros);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/date", authMiddleware, async (req, res) => {
  try {
    const { start, end } = req.query;

    const macros = await Macros.findOne({
      user: req.user._id,
      date: {
        $gte: new Date(start),
        $lte: new Date(end),
      },
    });

    res.json(macros);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

router.post("/today", authMiddleware, async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    let macros = await Macros.findOne({
      user: req.user._id,
      date: {
        $gte: start,
        $lte: end,
      },
    });

    if (macros) {
      return res.json(macros);
    }

    macros = await Macros.create({
      user: req.user._id,
      date: new Date(),

      targetCalories: req.body.targetCalories || 0,
      targetProtein: req.body.targetProtein || 0,
      targetCarbs: req.body.targetCarbs || 0,
      targetFats: req.body.targetFats || 0,
      targetFiber: req.body.targetFiber || 0,
    });

    res.status(201).json(macros);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

router.post("/meal", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      mealType,
      quantity,
      unit,
      calories,
      protein,
      carbs,
      fats,
      fiber,
    } = req.body;

    const { start, end } = getTodayRange();

    const macros = await Macros.findOne({
      user: req.user._id,
      date: {
        $gte: start,
        $lte: end,
      },
    });
    if (!macros) {
      return res.status(404).json({
        error: "No macro document found",
      });
    }

    const meal = {
      name,
      mealType,
      quantity,
      unit,
      calories,
      protein,
      carbs,
      fats,
      fiber,
    };

    macros.meals.push(meal);

    macros.consumedCalories += calories || 0;
    macros.consumedProtein += protein || 0;
    macros.consumedCarbs += carbs || 0;
    macros.consumedFats += fats || 0;
    macros.consumedFiber += fiber || 0;

    await macros.save();

    res.status(201).json(macros);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

router.delete("/meal/:mealId", authMiddleware, async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const macros = await Macros.findOne({
      user: req.user._id,
      date: {
        $gte: start,
        $lte: end,
      },
    });

    const meal = macros.meals.id(req.params.mealId);

    if (!meal) {
      return res.status(404).json({
        error: "Meal not found",
      });
    }

    macros.consumedCalories -= meal.calories || 0;

    macros.consumedProtein -= meal.protein || 0;

    macros.consumedCarbs -= meal.carbs || 0;

    macros.consumedFats -= meal.fats || 0;

    macros.consumedFiber -= meal.fiber || 0;

    meal.deleteOne();

    await macros.save();

    res.json({
      msg: "Meal removed",
      macros,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

export default router;
