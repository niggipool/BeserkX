import mongoose from "mongoose";

const setSchema = new mongoose.Schema({
  reps: { type: Number, required: true, min: 0 },
  weight: { type: Number, required: true, min: 0 },
  done: { type: Boolean, default: false },
});

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: [setSchema],
});

const workoutSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // 🔗 connection
      required: true,
    },
    workoutName: { type: String, required: true },
    exercises: [exerciseSchema], // ✅ fixed spelling
    volume: { type: Number, required: true },
    duration: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

const Workout = mongoose.model("Workout", workoutSchema);

export default Workout;
