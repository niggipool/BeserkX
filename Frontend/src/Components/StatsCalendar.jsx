import React, { useState } from "react";
import { ChevronLeft , ChevronRight} from "lucide-react";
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

const StatsCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();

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

    while (day <= endDate) {
      const days = [];

      for (let i = 0; i < 7; i++) {
        const cloneDay = day;

        days.push(
          <div
            key={day}
            className={`
              h-10 flex items-center justify-center rounded-full cursor-pointer
              ${!isSameMonth(day, monthStart) ? "text-gray-600" : ""}
              ${isSameDay(day, today) ? "bg-red-600 text-white" : "hover:bg-[#1a1a22]"}
            `}
          >
            {format(day, "d")}
          </div>,
        );

        day = addDays(day, 1);
      }

      rows.push(
        <div key={day} className="grid grid-cols-7 gap-2">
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
