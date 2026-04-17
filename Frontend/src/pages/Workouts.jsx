import React, { useState } from "react";

const Workouts = () => {
  const [battleLog, setBattleLog] = useState([]);
  const [showForge, setShowForge] = useState(false);

  const [technique, setTechnique] = useState({
    name: "",
    strikes: [],
  });

  const [strikeInput, setStrikeInput] = useState({
    reps: "",
    weight: "",
  });

  const startBattle = () => {
    setShowForge(true);
  };

  // ⚔️ Add Strike (Set)
  const addStrike = () => {
    if (!strikeInput.reps || !strikeInput.weight) return;

    setTechnique({
      ...technique,
      strikes: [...technique.strikes, strikeInput],
    });

    setStrikeInput({ reps: "", weight: "" });
  };

  // 🩸 Add Technique (Exercise)
  const forgeTechnique = () => {
    if (!technique.name || technique.strikes.length === 0) return;

    setBattleLog([...battleLog, technique]);
    setTechnique({ name: "", strikes: [] });
  };

  return (
    <div className="relative min-h-screen bg-black text-[#d4c8c8] p-6">

      {/* TITLE */}
      <h1 className="text-3xl text-red-700 tracking-wide mb-6 berserk-font">
        Battle Log
      </h1>

      {/* START */}
      <button
        onClick={startBattle}
        className="absolute right-10 py-2 px-4 border border-red-900 rounded-xl hover:bg-red-900/30 transition"
      >
        Begin Ritual ⚔️
      </button>

      {/* FORGE PANEL */}
      {showForge && (
        <div className="mt-12 border border-red-900 rounded-xl p-6 bg-[#0f0f13] shadow-[0_0_20px_rgba(120,0,0,0.3)] max-w-xl">

          {/* TECHNIQUE NAME */}
          <input
            placeholder="Forge Technique (e.g. Deadlift)"
            value={technique.name}
            onChange={(e) =>
              setTechnique({ ...technique, name: e.target.value })
            }
            className="w-full mb-4 px-3 py-2 bg-[#1a1a1f] outline-none"
          />

          {/* STRIKE INPUT */}
          <div className="flex gap-3 mb-3">
            <input
              placeholder="Strikes (Reps)"
              type="number"
              value={strikeInput.reps}
              onChange={(e) =>
                setStrikeInput({ ...strikeInput, reps: e.target.value })
              }
              className="px-3 py-2 bg-[#1a1a1f] w-24"
            />

            <input
              placeholder="Weight (kg)"
              type="number"
              value={strikeInput.weight}
              onChange={(e) =>
                setStrikeInput({ ...strikeInput, weight: e.target.value })
              }
              className="px-3 py-2 bg-[#1a1a1f] w-24"
            />

            <button
              onClick={addStrike}
              className="px-3 py-2 border border-red-900 hover:bg-red-900/30"
            >
              Add Strike
            </button>
          </div>

          {/* STRIKE LIST */}
          <div className="mb-4">
            {technique.strikes.map((s, i) => (
              <p key={i} className="text-sm text-gray-400">
                Strike {i + 1}: {s.reps} × {s.weight}kg
              </p>
            ))}
          </div>

          {/* FORGE TECHNIQUE */}
          <button
            onClick={forgeTechnique}
            className="px-4 py-2 border border-red-900 hover:bg-red-900/30"
          >
            Seal Technique
          </button>
        </div>
      )}

      {/* 🩸 BATTLE LOG DISPLAY */}
      <div className="mt-12">
        {battleLog.map((tech, i) => (
          <div
            key={i}
            className="mb-6 border border-red-900 p-4 rounded-xl bg-[#0f0f13]"
          >
            <h2 className="text-lg text-red-700">
              {tech.name}
            </h2>

            {tech.strikes.map((s, j) => (
              <p key={j} className="text-sm text-gray-400">
                {s.reps} × {s.weight}kg
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Workouts;