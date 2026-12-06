import React from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  Dumbbell,
  Shield,
  Flame,
  Swords,
  HeartPulse,
  Activity,
  Axe,
  Zap,
} from "lucide-react";

const MUSCLE_GROUPS = [
  {
    key: "chest",
    label: "Iron Chest",
    icon: Shield,
  },
  {
    key: "back",
    label: "Beast Spine",
    icon: Swords,
  },
  {
    key: "legs",
    label: "War Legs",
    icon: Axe,
  },
  {
    key: "shoulders",
    label: "Titan Shoulders",
    icon: Dumbbell,
  },
  {
    key: "arms",
    label: "Blade Arms",
    icon: Flame,
  },
  {
    key: "abs",
    label: "Core of Steel",
    icon: Zap,
  },
  {
    key: "glutes",
    label: "Glute Forge",
    icon: Activity,
  },
  {
    key: "cardio",
    label: "Endurance Trial",
    icon: HeartPulse,
  },
];

const Builder = () => {
  const navigate = useNavigate();
  const { label, isBerserkX } = useTheme();

  return (
    <div className="relative min-h-screen p-6 md:p-6 text-[#d4c8c8] overflow-hidden">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-4xl  tracking-wide berserk-font ">
          {label("builder")}
        </h1>

        <p className="text-sm text-gray-500 mt-2">{isBerserkX ? "Choose your battlefield." : "Choose a muscle group to explore."}</p>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6 pb-24">
        {MUSCLE_GROUPS.map((m) => {
          const Icon = m.icon;

          return (
            <div
              key={m.key}
              onClick={() => navigate(`/builder/${m.key}`)}
              className="
                group
                relative
                overflow-hidden
                cursor-pointer
                rounded-2xl
                border border-red-900/50
                bg-[#0b0b0f]
                py-10 px-3
                md:p-16
                flex flex-col items-center justify-center
                gap-3
                active:scale-[0.98]
                transition-all duration-300
                hover:border-red-700
                hover:shadow-[0_0_30px_rgba(120,0,0,0.45)]
              "
            >
              {/* GLOW */}
              <div
                className="
                  absolute inset-0 opacity-0
                  group-hover:opacity-100
                  transition-opacity duration-300
                  bg-[radial-gradient(circle_at_center,rgba(120,0,0,0.18),transparent_70%)]
                "
              />

              {/* ICON */}
              <div
                className="
                  relative z-10
                  h-12 w-12
                  rounded-full
                  border border-red-900/50
                  flex items-center justify-center
                  bg-[#121217]
                  group-hover:scale-110
                  transition-transform duration-300
                "
              >
                <Icon className="text-red-700 w-6 h-6" />
              </div>

              {/* TITLE */}
              <h2
                className="
                  relative z-10
                  text-sm md:text-lg
                  text-center
                  leading-tight
                  font-medium
                  group-hover:text-white
                  transition-colors duration-300
                "
              >
                {isBerserkX ? m.label : m.key.charAt(0).toUpperCase() + m.key.slice(1)}
              </h2>

              {/* SMALL DECOR */}
              <div
                className="
                  absolute bottom-0 left-0
                  h-[2px] w-0
                  bg-red-700
                  group-hover:w-full
                  transition-all duration-500
                "
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Builder;
