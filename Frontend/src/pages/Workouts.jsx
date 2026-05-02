import React, { useState, useEffect } from "react";
import { CircleAlert, Check, EllipsisVertical } from "lucide-react";
import API from "../api/axios";
import { useRef } from "react";
import SelectedExerciseCard from "../Components/SelectedExerciseCard";

/* -------------------- Exercise Card -------------------- */
const ExerciseCard = ({ exercise, updateExercise }) => {
  const [setCount, setSetCount] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [showExerciseCard, setShowExerciseCard] = useState(false);

  const [setInput, setSetInput] = useState({
    reps: "",
    weight: "",
  });

  const addSet = () => {
    if (!setInput.reps || !setInput.weight) return;

    const newSets = [
      ...exercise.sets,
      {
        reps: Number(setInput.reps),
        weight: Number(setInput.weight),
        done: false,
      },
    ];

    updateExercise({ ...exercise, sets: newSets });

    setSetInput({ reps: "", weight: "" });
    setSetCount(setCount + 1);
  };

  const searchExercise = async (search) => {
    try {
      const res = await API.get("/exercises", {
        params: { name: search },
      });
      setResults(res.data);
      console.log(results);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    console.log(selectedExercise);
    setShowExerciseCard(true);
  }, [selectedExercise]);

  return (
    <div className="border border-red-900/70 p-4 mt-4 rounded-xl bg-[#0b0b0f] shadow-[0_0_20px_rgba(120,0,0,0.2)]">
      {/* Exercise Name */}
      <div className="relative">
        <div
          className="flex justify-center mb-3 gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <div className=" w-full">
            <input
              type="text"
              placeholder="Forge Technique..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                updateExercise({ ...exercise, name: e.target.value });

                searchExercise(e.target.value);
                setShowDropdown(true);
              }}
              className="bg-[#121217] px-3 py-2 rounded w-full border border-red-900/40 focus:ring-1 focus:ring-red-800 outline-none"
            />
            {/*DROPDOWN MENU */}
            {showDropdown && results.length > 0 && (
              <div
                ref={dropdownRef}
                className="relative w-full bg-[#0b0b0f] border border-red-900/60 rounded-lg mt-1 max-h-60 overflow-y-auto z-20 shadow-[0_8px_20px_rgba(0,0,0,0.6)]"
              >
                {results.map((item) => (
                  <div
                    key={item._id}
                    className="px-3 py-2 text-sm border-b border-red-900/20 cursor-pointer hover:bg-red-900/40 transition flex gap-2 items-center"
                    onClick={() => {
                      setSelectedExercise(item);
                      setSearch(item.name);
                      updateExercise({ ...exercise, name: item.name });
                      setResults([]);
                      setShowDropdown(false);
                    }}
                  >
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="rounded-[50%] h-13 w-13 text-center bg-white"
                    />
                    <span className="text-xl">{item.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className=" px-2 py-2 hover:text-red-500"
          >
            <EllipsisVertical size={16} />
          </button>
        </div>

        {/* MENU */}
        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 bg-[#0b0b0f] border border-red-900/60 rounded-lg shadow-[0_0_15px_rgba(120,0,0,0.4)] w-36 z-10">
            <button className="block w-full px-3 py-2 hover:bg-red-900/30">
              Delete
            </button>
            <button className="block w-full px-3 py-2 hover:bg-red-900/30">
              Duplicate
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center py-2 mb-2 bg-[#121217] border border-red-800 w-fit px-3 rounded-lg">
        {showExerciseCard && (
          <SelectedExerciseCard selectedExercise={selectedExercise} />
        )}
      </div>

      {/* Header */}
      <div className="mb-2 flex gap-6 text-xs tracking-wider text-red-700 opacity-80">
        <span className="w-10 text-center">STRIKE</span>
        <span className="w-16 text-center">HITS</span>
        <span className="w-20 text-center">BURDEN</span>
        <span className="w-16 text-center">MARK</span>
      </div>

      {/* Sets */}
      {exercise.sets.map((set, i) => (
        <div key={i} className="flex gap-6 mb-1 items-center">
          <span className="w-10 text-center">{i + 1}.</span>
          <span className="w-16 text-center">{set.reps}hello</span>
          <span className="w-20 text-center">{set.weight}</span>

          <span className="w-16 flex items-center justify-center">
            {set.done ? (
              <Check className="text-red-700 drop-shadow-[0_0_6px_rgba(160,0,0,0.8)]" />
            ) : (
              <input
                type="checkbox"
                checked={set.done}
                onChange={() => {
                  const updatedSets = [...exercise.sets];
                  updatedSets[i].done = true;
                  updateExercise({ ...exercise, sets: updatedSets });
                }}
                className="accent-red-900"
              />
            )}
          </span>
        </div>
      ))}

      {/* Add Set */}
      <div className="flex gap-6 mt-3 items-center">
        <span className="px-2 py-1 w-10 text-center">{setCount}</span>

        <input
          placeholder="6"
          type="number"
          value={setInput.reps}
          onChange={(e) => setSetInput({ ...setInput, reps: e.target.value })}
          className="bg-[#121217] px-2 py-1 w-16 rounded text-center border border-red-900/40"
        />

        <input
          placeholder="100"
          type="number"
          value={setInput.weight}
          onChange={(e) => setSetInput({ ...setInput, weight: e.target.value })}
          className="bg-[#121217] px-2 py-1 w-20 rounded text-center border border-red-900/40"
        />

        <button
          onClick={addSet}
          className="border border-red-900/70 px-3 py-1 w-20 hover:bg-red-900/30 transition"
        >
          + Strike
        </button>
      </div>
    </div>
  );
};

/* -------------------- Main Component -------------------- */
const Workouts = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [workoutName, setWorkoutName] = useState("");
  const [error, setError] = useState("");
  const [showWorkout, setShowWorkout] = useState(false);
  const [exercises, setExercises] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!workoutName.trim()) {
      setError(
        <span className="flex gap-1 items-center">
          <CircleAlert className="w-4 h-4" />
          Name is required
        </span>,
      );
      return;
    }

    setError("");
    setShowDialog(false);
    setShowWorkout(true);
  };

  const addExercise = () => {
    setExercises([...exercises, { id: Date.now(), name: "", sets: [] }]);
  };

  const updateExercise = (id, updated) => {
    setExercises(exercises.map((ex) => (ex.id === id ? updated : ex)));
  };

  const endWorkout = async () => {
    const workoutData = { workoutName, exercises };

    try {
      const res = await API.post("/workouts", workoutData);
      setShowWorkout(false);
      setExercises([]);
      setWorkoutName("");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative p-6 bg-black min-h-screen text-[#d4c8c8]">
      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-3xl text-red-700 tracking-wide berserk-font">
          BATTLE LOG
        </h1>

        <button
          className="py-2 px-5 border border-red-900 rounded-xl hover:bg-red-900/30 transition"
          onClick={() => setShowDialog(true)}
        >
          Begin Ritual
        </button>
      </div>

      {/* ACTIVE WORKOUT */}
      {showWorkout && (
        <div className="mt-10 border border-red-900/60 p-6 rounded-xl bg-[#0b0b0f] shadow-[0_0_25px_rgba(120,0,0,0.25)]">
          <div className="flex justify-between mb-6">
            <h1 className="text-2xl capitalize text-red-700">{workoutName}</h1>
          </div>

          {exercises.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              updateExercise={(updated) => updateExercise(ex.id, updated)}
            />
          ))}

          <div className="flex flex-col mt-4 gap-2">
            <button
              onClick={addExercise}
              className="px-4 py-2 border border-red-900 bg-red-900/80 hover:bg-red-900"
            >
              Forge Technique
            </button>

            <button
              className="px-4 py-2 border border-red-900 text-red-700 hover:bg-red-900/20"
              onClick={endWorkout}
            >
              Seal Fate
            </button>
          </div>
        </div>
      )}

      {/* DIALOG */}
      {showDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-[#0a0a0a] p-5 rounded-lg w-80 border border-red-900">
            <h2 className="text-red-700 mb-4">NAME YOUR BATTLE</h2>

            <form onSubmit={handleSubmit}>
              <input
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                className="w-full border px-3 py-2 mb-2 bg-[#121217]"
                placeholder="e.g. Eclipse Training"
              />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setShowDialog(false)}
                  className="px-3 py-1 border"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-3 py-1 bg-red-900 text-black"
                >
                  Begin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workouts;
