import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import API from "../api/axios";
import { useTheme } from "../context/ThemeContext";

// FORMAT DATE
const formatDate = (date) => {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// DYNAMIC Y-AXIS FOR REPS
const getRepTicks = (max) => {
  if (max <= 20) return [0, 5, 10, 15, 20];

  const rounded = Math.ceil(max / 20) * 20;

  const step = rounded / 5;

  return Array.from({ length: 6 }, (_, i) => Math.round(i * step));
};

const Stats = () => {
  const { label, isBerserkX } = useTheme();
  const [activeTab, setActiveTab] = useState("reps");
  const [workout, setWorkout] = useState([]);

  // FETCH WORKOUTS
  const getWorkout = async () => {
    try {
      const res = await API.get("/workouts");
      setWorkout(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getWorkout();
  }, []);

  // CREATE 6 BI-WEEKLY BUCKETS
  const chartData = useMemo(() => {
    const now = new Date();

    const buckets = [];

    // CREATE 12 WEEKLY BUCKETS
    for (let i = 10; i >= 0; i--) {
      const start = new Date();

      start.setHours(0, 0, 0, 0);

      start.setDate(now.getDate() - i * 7);

      const end = new Date(start);

      end.setDate(start.getDate() + 6);

      buckets.push({
        label: formatDate(start),

        start,
        end,

        reps: 0,
        duration: 0,
      });
    }

    // ALLOCATE WORKOUTS
    workout.forEach((w) => {
      const workoutDate = new Date(w.createdAt);

      // TOTAL REPS
      const totalReps = w.exercises.reduce((sum, ex) => {
        return sum + ex.sets.reduce((setSum, s) => setSum + (s.reps || 0), 0);
      }, 0);

      // DURATION IN MINUTES
      const durationMinutes = (w.duration || 0) / 60000;

      // FIND MATCHING WEEK
      const bucket = buckets.find(
        (b) => workoutDate >= b.start && workoutDate <= b.end,
      );

      if (bucket) {
        bucket.reps += totalReps;

        bucket.duration += durationMinutes;
      }
    });

    return buckets.map((b) => ({
      label: b.label,

      range: `${formatDate(b.start)} - ${formatDate(b.end)}`,

      reps: b.reps,

      duration: Number(b.duration.toFixed(1)),
    }));
  }, [workout]);

  // Y MAX
  const repMax = Math.max(...chartData.map((d) => d.reps || 0), 20);

  const durationMax = Math.max(...chartData.map((d) => d.duration || 0), 1);

  const yMax =
    activeTab === "duration"
      ? Math.ceil(durationMax)
      : Math.ceil(repMax / 20) * 20;

  // DYNAMIC TICKS
  const yTicks =
    activeTab === "duration"
      ? Array.from({ length: yMax + 1 }, (_, i) => i)
      : getRepTicks(yMax);

  // TOTAL VALUE
  const totalValue = chartData.reduce((sum, item) => {
    return sum + (item[activeTab] || 0);
  }, 0);

  return (
    <div
      className="
        w-full
        relative
        bg-[#0a0a0a]
        border border-red-900/30
        rounded-2xl
        p-4 md:p-5=10
        text-white
        shadow-[0_0_25px_rgba(120,0,0,0.15)]
      "
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl text-red-700 berserk-font">{label("stats")}</h2>

          <p className="text-xs text-gray-500 mt-1">
            {isBerserkX ? "Every battle leaves a scar." : "Your activity at a glance."}
          </p>
        </div>

        <select
          className="
            bg-[#121217]
            border border-red-900/40
            text-xs
            px-3 py-2
            rounded-lg
            
            outline-none
focus:outline-none
focus:ring-0
          "
        >
          <option>Last 12 Weeks</option>
        </select>
      </div>

      {/* TABS */}
      <div className="flex gap-3 mb-5">
        {["duration", "reps"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-4 py-2
              outline-none
  focus:outline-none
  focus:ring-0
              rounded-lg
              text-sm
              capitalize
              transition-all
              ${
                activeTab === tab
                  ? "bg-red-900 text-white shadow-[0_0_10px_rgba(120,0,0,0.5)]"
                  : "bg-[#121217] text-gray-400 hover:text-white"
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TOTAL */}
      <div className="mb-5">
        <p className="text-3xl font-bold text-red-600">
          {activeTab === "duration"
            ? totalValue.toFixed(1)
            : Math.round(totalValue)}

          <span className="text-lg text-gray-400 ml-1">
            {activeTab === "reps" ? "reps" : "mins"}
          </span>
        </p>

        <p className="text-xs text-gray-500 mt-1">Total tracked</p>
      </div>

      {/* EMPTY */}
      {chartData.length === 0 ? (
        <div
          className="
            h-[250px]
            flex items-center justify-center
            text-gray-500 text-sm
          "
        >
          {isBerserkX ? "No battle records yet." : "No workout records yet."}
        </div>
      ) : (
        <div
          className="w-full h-[260px] outline-none focus:outline-none "
          style={{
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              tabIndex={-1}
              margin={{
                top: 5,
                right: 0,
                left: window.innerWidth < 768 ? -15 : -10,
                bottom: 0,
              }}
              style={{
                outline: "none",
              }}
            >
              {/* GRID */}
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1f1f27"
                vertical={false}
              />

              {/* X AXIS */}
              <XAxis
                dataKey="label"
                interval={0}
                padding={{ left: 0, right: 0 }}
                tick={({ x, y, payload, index }) => {
                  // SHOW EVERY OTHER LABEL
                  if (index % 2 !== 0) return null;

                  return (
                    <text
                      x={x}
                      y={y + 10}
                      textAnchor="middle"
                      fill="#777"
                      fontSize={12}
                    >
                      {payload.value}
                    </text>
                  );
                }}
                axisLine={false}
                tickLine={false}
              />

              {/* Y AXIS */}
              <YAxis
                domain={[0, yMax]}
                ticks={yTicks}
                width={40}
                tickFormatter={(value) =>
                  activeTab === "duration" ? `${value}hr` : value
                }
                tick={{
                  fill: "#777",
                  fontSize: 12,
                }}
                axisLine={false}
                tickLine={false}
              />

              {/* TOOLTIP */}
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;

                    return (
                      <div
                        className="
            bg-[#121217]
            border border-red-900/40
            rounded-xl
            p-3
            shadow-lg
            outline-none
             focus:outline-none
  focus:ring-0
          "
                      >
                        {/* WEEK RANGE */}
                        <p className="text-xs text-gray-400 mb-2">
                          {data.range}
                        </p>

                        {/* VALUE */}
                        <p className="text-red-600 font-semibold">
                          {activeTab === "reps"
                            ? `${Math.round(data.reps)} total reps`
                            : `${data.duration.toFixed(1)} mins`}
                        </p>
                      </div>
                    );
                  }

                  return null;
                }}
                cursor={{
                  fill: "rgba(255,255,255,0.03)",
                }}
              />

              {/* BAR */}
              <Bar
                dataKey={activeTab}
                isAnimationActive={false}
                tabIndex={-1}
                radius={[6, 6, 0, 0]}
                fill="url(#colorGradient)"
              />

              {/* GRADIENT */}
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dc2626" />

                  <stop offset="100%" stopColor="#7f1d1d" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Stats;
