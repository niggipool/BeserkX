import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { Check, Clock3 } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const Progress = () => {
  const [workout, setWorkout] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const { label, isBerserkX } = useTheme();

  const getWorkout = async () => {
    setLoading(true); setLoadError("");
    try { const res = await API.get("/workouts"); setWorkout([...res.data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))); }
    catch { setLoadError("Could not load your workout history."); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    getWorkout();
  }, []);

  // ⚔️ TIME AGO
  const getTimeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) {
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }

    if (hours > 0) {
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    return `${minutes} min ago`;
  };
  const formatDuration = (ms) => {
    if (!ms) return "0s";

    const totalSeconds = Math.floor(ms / 1000);

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const seconds = totalSeconds % 60;

    // HOURS
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    // MINUTES
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }

    // ONLY SECONDS
    return `${seconds}s`;
  };

  return (
    <div className="relative p-6  min-h-screen text-[#d4c8c8]">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl  tracking-wide berserk-font">
          {label("progress")}
        </h1>

        <p className="text-gray-500 text-sm mt-1">
          {isBerserkX ? "Every battle leaves a scar." : "Review your completed workouts."}
        </p>
      </div>

      {/* EMPTY */}
      {loading && <p role="status">Loading workout history…</p>}
      {loadError && <div role="alert"><p>{loadError}</p><button className="mt-3 rounded-lg border border-red-900 px-4 py-2" onClick={getWorkout}>Try again</button></div>}
      {!loading && !loadError && workout.length === 0 && (
        <div className="flex items-center justify-center h-[60vh] ">
          <p className="text-gray-500 text-lg">{isBerserkX ? "No battles recorded yet..." : "No workouts recorded yet..."}</p>
        </div>
      )}

      {/* GRID */}
      {!loading && !loadError && workout.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 opacity-75 md:opacity-100">
          {workout.map((w, i) => (
            <div
              key={i}
              className="border border-red-900/50 rounded-2xl bg-[#0b0b0f] p-5 shadow-[0_0_20px_rgba(120,0,0,0.15)] hover:shadow-[0_0_25px_rgba(120,0,0,0.35)] transition"
            >
              {/* WORKOUT HEADER */}
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h1 className="font-bold text-xl text-red-700 capitalize">
                    {w.workoutName}
                  </h1>

                  {/* ⚔️ TIME AGO */}
                  <p className="text-xs text-gray-500 mt-1">
                    {getTimeAgo(w.createdAt)}
                  </p>
                </div>

                {/* STATS */}
                <div className="text-right space-y-2">
                  {/* VOLUME */}
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-500">
                      {label("totalVolume")}
                    </p>

                    <h2 className="text-red-700 font-bold">
                      {w.volume || 0} kg
                    </h2>
                  </div>

                  {/* DURATION */}
                  <div className="flex items-center justify-end gap-1 text-[10px] uppercase tracking-widest text-gray-500">
                    Duration:
                    <span>{formatDuration(w.duration)}</span>{" "}
                  </div>
                </div>
              </div>

              {/* EXERCISES */}
              <div className="space-y-4">
                {w.exercises.map((ex, index) => (
                  <div
                    key={ex._id || index}
                    className="bg-[#121217] border border-red-900/20 rounded-xl p-3"
                  >
                    {/* Exercise Name */}
                    <h2 className="text-sm font-semibold capitalize mb-3">
                      {ex.name}
                    </h2>

                    {/* HEADER */}
                    {/* HEADER */}
                    <div className="grid grid-cols-[0.5fr_1fr_1fr_0.7fr] md:grid-cols-4 gap-2 md:gap-4 text-[10px] md:text-xs tracking-wider text-red-700/70 mb-2 px-1">
                      <span className="text-center">{label("set")}</span>

                      <span className="text-center">
                        {ex.sets.some((s) => s.duration) ? "KM" : label("reps")}
                      </span>

                      <span className="text-center">
                        {ex.sets.some((s) => s.duration) ? "Time" : label("weight")}
                      </span>

                      <span className="text-center">{label("completed")}</span>
                    </div>

                    {/* SETS */}
                    <div className="space-y-2">
                      {ex.sets.map((set, j) => (
                        <div
                          key={j}
                          className="grid grid-cols-[0.5fr_1fr_1fr_0.7fr] md:grid-cols-4 gap-2 md:gap-4 items-center bg-black/30 rounded-lg px-2 py-2 text-sm"
                        >
                          {/* STRIKE */}
                          <span className="text-center text-red-700 font-semibold">
                            {j + 1}
                          </span>

                          {/* HITS / KM */}
                          <span className="text-center">{set.reps}</span>

                          {/* BURDEN / TIME */}
                          <span className="text-center">
                            {set.duration || `${set.weight}kg`}
                          </span>

                          {/* MARK */}
                          <span className="flex items-center justify-center">
                            {set.done ? (
                              <Check
                                size={16}
                                className="text-red-700 drop-shadow-[0_0_6px_rgba(160,0,0,0.8)]"
                              />
                            ) : (
                              <span className="text-gray-600">—</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Progress;
