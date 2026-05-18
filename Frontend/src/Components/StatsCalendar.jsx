import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
} from "date-fns";
import API from "../api/axios";

const StatsCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();
  const [workout, setWorkout] = useState([]);

  // FETCH WORKOUTS
  const getWorkout = async () => {
    try {
      const res = await API.get("/workouts");
      setWorkout(res.data);
      console.log(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getWorkout();
  }, []);

  const renderHeader = () => (
    <div className="flex justify-between items-center relative mb-4 ">
      <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
        <ChevronLeft size={16} />
      </button>
      <h2 className="text-lg font-semibold">
        {format(currentMonth, "MMMM yyyy")}
      </h2>
      <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
        <ChevronRight size={16} />
      </button>
    </div>
  );

  const renderDays = () => {
    const days = [];
    const start = startOfWeek(currentMonth);

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center text-sm text-gray-400">
          {format(addDays(start, i), "EEE")}
        </div>,
      );
    }

    return <div className="grid grid-cols-7 mb-2">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let day = startDate;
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

    while (day <= endDate) {
      const days = [];

      for (let i = 0; i < 7; i++) {
        const cloneDay = day;

        // find workout for this date
        const workoutForDay = workout.find((ex) =>
          isSameDay(new Date(ex.createdAt), cloneDay),
        );

        const hasWorkout = !!workoutForDay;

        days.push(
          <div key={cloneDay.toString()} className="relative group">
            <div
              className={`
              h-10 flex items-center justify-center rounded-full cursor-pointer transition-all
              ${!isSameMonth(cloneDay, monthStart) ? "text-gray-600" : ""}
              ${
                isSameDay(cloneDay, today)
                  ? " text-red-700 underline"
                  : hasWorkout
                    ? "bg-red-900 text-white"
                    : "hover:bg-[#1a1a22]"
              }
            `}
            >
              {format(cloneDay, "d")}
            </div>

            {/* TOOLTIP */}
            {hasWorkout && (
              <div
                className=" outline outline-red-700 bg-[#121217]
            border border-red-900/40
            rounded-xl
            p-3
            shadow-lg
                absolute z-50 hidden group-hover:flex
                -top-12 left-1/2 -translate-x-1/2
                 text-white text-xs
                  whitespace-nowrap
                
              "
              >
                Duration: {formatDuration(workoutForDay.duration)}
              </div>
            )}
          </div>,
        );

        day = addDays(day, 1);
      }

      rows.push(
        <div key={day.toString()} className="grid grid-cols-7 gap-2">
          {days}
        </div>,
      );
    }

    return <div className="space-y-2">{rows}</div>;
  };

  return (
    <div className="bg-[#0a0a0a] relative text-white p-4 rounded-2xl w-full max-w-md outline-1 outline-red-700">
      <h1 className="text-lg font-semibold">Calender</h1>

      {renderHeader()}
      {renderDays()}
      {renderCells()}
    </div>
  );
};

export default StatsCalendar;
