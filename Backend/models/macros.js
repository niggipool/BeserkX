import mongoose from "mongoose";

const mealSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  mealType: {
    type: String,
    enum: ["breakfast", "lunch", "dinner", "snack"],
    default: "snack",
  },

  quantity: {
    type: Number,
    default: 1,
  },

  unit: {
    type: String,
    default: "serving",
  },

  calories: {
    type: Number,
    default: 0,
  },

  protein: {
    type: Number,
    default: 0,
  },

  carbs: {
    type: Number,
    default: 0,
  },

  fats: {
    type: Number,
    default: 0,
  },

  fiber: {
    type: Number,
    default: 0,
  },
});

const macrosSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    targetCalories: Number,
    targetProtein: Number,
    targetCarbs: Number,
    targetFats: Number,
    targetFiber: Number,

    consumedCalories: {
      type: Number,
      default: 0,
    },

    consumedProtein: {
      type: Number,
      default: 0,
    },

    consumedCarbs: {
      type: Number,
      default: 0,
    },

    consumedFats: {
      type: Number,
      default: 0,
    },

    consumedFiber: {
      type: Number,
      default: 0,
    },

    meals: [mealSchema],
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Macros", macrosSchema);
