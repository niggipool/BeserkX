import React, { useEffect, useState } from "react";
import { Flame, Dumbbell, Swords, Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { differenceInCalendarDays } from "date-fns";
import { useMacros } from "../context/MacroContext";
import { useTheme } from "../context/ThemeContext";

const Dashboard = () => {
  const { todayMacros, getTodayMacros } = useMacros();
  const { user } = useAuth();
  const [workout, setWorkout] = useState([]);
  const navigate = useNavigate();
  const [streak, setStreak] = useState(0);
  const { label, isBerserkX } = useTheme();

  const getWorkout = async () => {
    const res = await API.get("/workouts");

    setWorkout(res.data);
  };  

  const volume = () => {    
    let vol = 0;

    workout.forEach((ex) => {
      vol += ex.volume;
    });

    return vol;
  };

  const totalDuration = () => {
    let totalMs = 0;

    workout.forEach((ex) => {
      totalMs += Number(ex.duration || 0);
    });

    // convert ms → sec
    const totalSeconds = Math.floor(totalMs / 1000);

    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    // dynamic formatting
    if (hrs > 0) {
      return `${hrs}h ${mins}m ${secs}s`;
    }

    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }

    return `${secs}s`;
  };

  const getTimeAgo = (date) => {
    if (!date) return "No workouts yet";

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

  const calculateStreak = (workouts) => {
    if (!workouts.length) return 0;

    // unique workout days
    const uniqueDates = [
      ...new Set(workouts.map((w) => new Date(w.createdAt).toDateString())),
    ]
      .map((date) => new Date(date))
      .sort((a, b) => b - a);

    let streak = 0;

    for (let i = 0; i < uniqueDates.length; i++) {
      const current = uniqueDates[i];

      const previous = i === 0 ? new Date() : uniqueDates[i - 1];

      const diff = differenceInCalendarDays(previous, current);

      // today or consecutive day
      if (diff === 0 || diff === 1) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  useEffect(() => {
    getWorkout();
  }, []);

  useEffect(() => {
    if (workout.length > 0) {
      setStreak(calculateStreak(workout));
    }
  }, [workout]);

  return (
    <div className="min-h-screen text-[#d4c8c8] p-6 opacity-85">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-red-900/40 bg-[#0b0b0f] p-8 shadow-[0_0_30px_rgba(120,0,0,0.2)]">
        {/* GLOW */}
        <div className="absolute -top-20 right-0 h-72 w-72 rounded-full bg-red-900/10 blur-3xl"></div>

        <div className="relative z-10">
          <p className="text-red-700 tracking-[0.3em] text-xs uppercase mb-3">
            {isBerserkX ? "The Struggle Continues" : "Your fitness overview"}
          </p>

          <h1 className="  tracking-wide text-4xl font-bold leading-tight berserk-font">
            Welcome Back,
          </h1>

          <h1 className="berserk-font text-red-600 text-4xl font-bold leading-tight">
            {user.name}
          </h1>

          <p className="text-gray-500 mt-4 max-w-xl">
            {isBerserkX
              ? "Every rep is another swing against fate. Continue your ascent through the battlefield."
              : "Keep building consistency one workout at a time."}
          </p>

          <div className="flex gap-4 mt-8 flex-wrap">
            <button
              onClick={() =>
                navigate("/workouts", {
                  state: {
                    openDialog: true,
                  },
                })
              }
              className="px-5 py-3 bg-red-900 hover:bg-red-800 rounded-xl transition shadow-[0_0_20px_rgba(120,0,0,0.5)]"
            >
              {isBerserkX ? "Begin Battle" : "Start Workout"}
            </button>

            <button
              onClick={() => navigate("/progress")}
              className="px-5 py-3 border border-red-900 hover:bg-red-900/20 rounded-xl transition"
            >
              View {label("progress")}
            </button>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">
        <div
          onClick={() => navigate("/macros")}
          className="
    bg-[#0b0b0f]
    border border-red-900/30
    rounded-2xl
    p-5

    hover:border-red-700
    hover:scale-[1.02]

    transition
    cursor-pointer

    sm:col-span-2
    xl:col-span-4
  "
        >
          {(() => {
            const progress = Math.min(
              100,
              ((todayMacros?.consumedCalories || 0) /
                (todayMacros?.targetCalories || 1)) *
                100,
            );

            return (
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* LEFT */}
                <div>
                  <p className="text-xs tracking-widest text-gray-500 uppercase">
                    {label("macros")}
                  </p>

                  <h2 className="text-3xl font-bold mt-2">
                    {todayMacros?.consumedCalories || 0}
                    <span className="text-red-700">
                      {" "}
                      / {todayMacros?.targetCalories || 0}
                    </span>
                  </h2>

                  <p className="text-sm text-gray-500 mt-2">
                    {Math.max(
                      0,
                      (todayMacros?.targetCalories || 0) -
                        (todayMacros?.consumedCalories || 0),
                    )}{" "}
                    calories remaining
                  </p>

                  {/* MACROS */}
                </div>

                {/* RIGHT */}
                <div className="md:text-right">
                  <div className="text-red-700 text-sm mb-3">
                    {isBerserkX ? "Review Rations" : "Review nutrition"} →
                  </div>

                  <div className="w-full md:w-40 h-3 bg-black/40 rounded-full overflow-hidden border border-red-900/20">
                    <div
                      className={`h-full transition-all duration-500 ${
                        progress < 70
                          ? "bg-red-700"
                          : progress < 100
                            ? "bg-red-600"
                            : "bg-green-700"
                      }`}
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    {progress.toFixed(0)}% complete
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
        {/* CARD */}
        <div className="bg-[#0b0b0f] border border-red-900/30 rounded-2xl p-5 hover:border-red-700 transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs tracking-widest text-gray-500 uppercase">
                {label("activity")}
              </p>

              <h2 className="text-3xl font-bold mt-2">
                <span>{workout.length}</span>
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-red-900/20">
              <Swords className="text-red-700" />
            </div>
          </div>
        </div>

        {/* CARD */}
        <div className="bg-[#0b0b0f] border border-red-900/30 rounded-2xl p-5 hover:border-red-700 transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs tracking-widest text-gray-500 uppercase">
                {label("totalVolume")}
              </p>

              <h2 className="text-3xl font-bold mt-2">
                <span>{volume()}</span>
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-red-900/20">
              <Dumbbell className="text-red-700" />
            </div>
          </div>
        </div>

        {/* CARD */}
        <div className="bg-[#0b0b0f] border border-red-900/30 rounded-2xl p-5 hover:border-red-700 transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs tracking-widest text-gray-500 uppercase">
                Streak
              </p>

              <h2 className="text-3xl font-bold mt-2">{streak}</h2>
            </div>

            <div className="p-3 rounded-xl bg-red-900/20">
              <Flame className="text-red-700" />
            </div>
          </div>
        </div>

        {/* CARD */}
        <div className="bg-[#0b0b0f] border border-red-900/30 rounded-2xl p-5 hover:border-red-700 transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs tracking-widest text-gray-500 uppercase">
                Endurance
              </p>

              <h2 className="text-3xl font-bold mt-2">{totalDuration()}</h2>
            </div>

            <div className="p-3 rounded-xl bg-red-900/20">
              <Activity className="text-red-700" />
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
        {/* RECENT BATTLE */}
        <div className="xl:col-span-2 bg-[#0b0b0f] border border-red-900/30 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl text-red-700">{label("latestWorkout")}</h2>

            {workout.length > 0 ? (
              <div className="flex gap-4 items-center">
                <span className="text-xs text-gray-500">
                  {getTimeAgo(workout.at(-1)?.createdAt)}
                </span>

                <span className="text-red-700 text-xs">
                  {workout.at(-1)?.volume || 0} kg
                </span>
              </div>
            ) : (
              <span className="text-xs text-gray-500">
                {" "}
                {isBerserkX ? "No records of struggle" : "No workouts recorded"}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {workout.at(-1)?.exercises?.map((ex, index) => {
              const totalVolume = ex.sets.reduce((sum, set) => {
                return sum + set.reps * set.weight;
              }, 0);

              return (
                <div
                  key={index}
                  className="bg-black/30 rounded-xl p-4 border border-red-900/10"
                >
                  <div className="flex justify-between">
                    <h3 className="font-semibold">{ex.name}</h3>

                    <span className="text-red-700">{totalVolume}kg</span>
                  </div>

                  <p className="text-sm text-gray-500 mt-1">
                    {ex.sets.length} {isBerserkX ? "strikes" : "sets"} completed
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* QUOTE */}
        <div className="bg-[#0b0b0f] border border-red-900/30 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-red-700 mb-4">
              {isBerserkX ? "Scripture" : "Keep going"}
            </p>

            <h2 className="text-2xl leading-relaxed font-semibold">
              {isBerserkX ? "“Struggle, endure, contend.”" : "“Progress is built one workout at a time.”"}
            </h2>
          </div>

          {isBerserkX && <p className="text-gray-600 mt-6 text-sm">— Berserk</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
