import React from "react";
import { useNavigate } from "react-router-dom";

const MUSCLE_GROUPS = [
  { key: "chest", label: "Iron Chest" },
  { key: "back", label: "Beast Spine" },
  { key: "legs", label: "War Legs" },
  { key: "shoulders", label: "Titan Shoulders" },
  { key: "arms", label: "Blade Arms" },
  { key: "abs", label: "Core of Steel" },
  { key: "glutes", label: "Glute Forge" },
  { key: "cardio", label: "Endurance Trial" },
];

const Builder = () => {
  const navigate = useNavigate();

  return (
    <div className="relative p-6 text-[#d4c8c8]">
      <h1 className="text-2xl text-red-700 mb-6">
        Training Techniques
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {MUSCLE_GROUPS.map((m) => (
          <div
            key={m.key}
            onClick={() => navigate(`/builder/${m.key}`)}
            className="cursor-pointer bg-[#0f0f13] border border-red-900 rounded-xl p-25 text-center hover:shadow-[0_0_20px_rgba(120,0,0,0.5)] transition"
          >
            <h2 className="text-lg">{m.label}</h2>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Builder;