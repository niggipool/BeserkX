import React, { useEffect, useState } from "react";
import API from "../api/axios";

const Progress = () => {
  const [workout, setWorkout] = useState([]);
  const getWorkout = async () => {
    const res = await API.get("/workouts");
    setWorkout(res.data);
  };

  useEffect(() => {
    getWorkout();
  }, []);

  return (
    <div className="relative p-6 bg-black min-h-screen text-[#d4c8c8]">
      {/* DISPLAY */}
      {workout.length > 0 && (
        <div>
          <h2 className="mb-2 text-3xl text-red-700 tracking-wide berserk-font">
            WAR RECORDS
          </h2>

          <div className="grid grid-cols-2 gap-5 flex-wrap">
            {workout.map((w, i) => (
              <div
                key={i}
                className="border border-red-900/50 p-4 rounded-xl bg-[#0b0b0f]"
              >
                <h1 className="font-bold text-red-700">{w.workoutName}</h1>

                {w.exercises.map((ex) => (
                  <div key={ex.id} className="ml-2 mt-2">
                    <h2>{ex.name}</h2>

                    {ex.sets.map((set, j) => (
                      <div key={j} className="text-sm text-gray-400">
                        {set.reps} × {set.weight}kg {set.done && "✔"}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}{" "}
    </div>
  );
};

export default Progress;
