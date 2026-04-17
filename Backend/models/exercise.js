import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  equipment: String,
  primary_muscle: { type: String, index: true },
  secondary_muscle: String,
  video: String,
  thumbnail: String,
  level: String,
});

const Exercise = mongoose.model("Exercise", exerciseSchema);

export default Exercise;
