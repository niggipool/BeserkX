import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

// Format: "Feb 1"
const formatDate = (date) => {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// Round Y-axis nicely
const getYAxisMax = (data, key) => {
  const max = Math.max(...data.map((d) => d[key] || 0), 0);
  return Math.ceil(max / 10) * 10 || 10;
};

const Stats = () => {
  const [activeTab, setActiveTab] = useState("reps");

  // 🔥 Combined dataset
  const rawData = [
    { date: "2026-02-01", reps: 10, duration: 20 },
    { date: "2026-02-15", reps: 20, duration: 35 },
    { date: "2026-03-01", reps: 15, duration: 25 },
    { date: "2026-03-15", reps: 30, duration: 50 },
    { date: "2026-03-29", reps: 34, duration: 60 },
    { date: "2026-04-12", reps: 30, duration: 40 },
  ];

  // Transform data
  const chartData = useMemo(() => {
    return rawData.map((item) => ({
      label: formatDate(new Date(item.date)),
      reps: item.reps,
      duration: item.duration,
    }));
  }, []);

  const yMax = getYAxisMax(chartData, activeTab);

  const weeklyValue =
    chartData[chartData.length - 1]?.[activeTab] || 0;

  return (
    <div className="w-full max-w  relative bg-[#0a0a0a] outline outline-red-700 rounded-2xl p-5 text-white shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Statistics</h2>

        <select className="bg-[#1f1f27] text-sm px-3 py-1 rounded-md outline-none">
          <option>Last 12 weeks</option>
        </select> 
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-4 text-sm">
        <button
          onClick={() => setActiveTab("duration")}
          className={`pb-1 transition ${
            activeTab === "duration"
              ? "text-white border-b-2 border-blue-500"
              : "text-gray-400"
          }`}
        >
          Duration
        </button>

        <button
          onClick={() => setActiveTab("reps")}
          className={`pb-1 transition ${
            activeTab === "reps"
              ? "text-white border-b-2 border-blue-500"
              : "text-gray-400"
          }`}
        >
          Reps
        </button>
      </div>

      {/* Weekly stat */}
      <div className="mb-4">
        <p className="text-2xl font-semibold">
          {weeklyValue}{" "}
          {activeTab === "reps" ? "reps" : "mins"}{" "}
          <span className="text-gray-400 text-sm font-normal">
            This week
          </span>
        </p>
      </div>

      {/* Chart */}
      <div className="w-full h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#2a2a35"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{ fill: "#888" }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              domain={[0, yMax]}
              ticks={Array.from(
                { length: yMax / 10 + 1 },
                (_, i) => i * 10
              )}
              tick={{ fill: "#888" }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) =>
                `${value} ${
                  activeTab === "reps" ? "reps" : "mins"
                }`
              }
              contentStyle={{
                backgroundColor: "#1f1f27",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
              }}
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
            />

            <Bar
              dataKey={activeTab}
              radius={[6, 6, 0, 0]}
              fill="url(#colorGradient)"
            />

            {/* Gradient */}
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Stats;