import Workout from "../models/workout.js";

export const createWorkout = async (req, res) => {
  try {
    const { workoutName, exercises, volume, duration } = req.body;

    const cleanedExercises = exercises.map((ex) => ({
      ...ex,
      sets: ex.sets.filter((set) => set.done === true),
    }));
    console.log(JSON.stringify(cleanedExercises, null, 2));
    console.log(volume);
    console.log(duration);

    const workout = await Workout.create({
      user: req.user.id,
      workoutName,
      exercises: cleanedExercises,
      volume,
      duration,
    });

    res.status(201).json(workout);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getWorkout = async (req, res) => {
  try {
    const workouts = await Workout.find({ user: req.user.id });
    res.json(workouts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
