import React, { useState, useEffect } from "react";
import {
  CircleAlert,
  Check,
  EllipsisVertical,
  X,
  Helicopter,
  Trash,
} from "lucide-react";
import API from "../api/axios";
import { useRef } from "react";
import SelectedExerciseCard from "../Components/SelectedExerciseCard";
import { useLocation } from "react-router-dom";
import Picker from "react-mobile-picker";

/* -------------------- Exercise Card -------------------- */
const ExerciseCard = ({ exercise, updateExercise, onDelete, onDuplicate }) => {
  const [setCount, setSetCount] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const [showDurationPicker, setShowDurationPicker] = useState(false);

  const [duration, setDuration] = useState({
    hours: "0",
    minutes: "30",
    seconds: "0",
  });
  const selections = {
    hours: Array.from({ length: 24 }, (_, i) => String(i)),
    minutes: Array.from({ length: 60 }, (_, i) => String(i)),
    seconds: Array.from({ length: 60 }, (_, i) => String(i)),
  };

  const [selectedExercise, setSelectedExercise] = useState(
    exercise.selectedExercise || null,
  );
  const isCardio =
    selectedExercise?.primary_muscle?.toLowerCase()?.includes("cardio") ||
    selectedExercise?.category?.toLowerCase()?.includes("cardio");
  const [showExerciseCard, setShowExerciseCard] = useState(false);

  const [setInput, setSetInput] = useState({
    reps: "",
    weight: "",
  });

  const addSet = () => {
    if (!setInput.reps || !setInput.weight) return;

    const newSet = isCardio
      ? {
          reps: Number(setInput.reps) || 0,
          duration: setInput.weight,
          done: false,
        }
      : {
          reps: Number(setInput.reps),
          weight: Number(setInput.weight),
          done: false,
        };

    const newSets = [...exercise.sets, newSet];

    updateExercise({ ...exercise, sets: newSets });

    setSetInput({ reps: "", weight: "" });
    setSetCount(setCount + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    if (!search.trim() || !showDropdown) return () => controller.abort();
    const delay = setTimeout(async () => {
      try {
        const res = await API.get("/exercises", {
          params: { name: search, limit: 20 },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setResults(res.data);
      } catch (err) {
        if (!controller.signal.aborted) console.error(err);
      }
    }, 300);

    return () => { clearTimeout(delay); controller.abort(); };
  }, [search, showDropdown]);

  useEffect(() => {
    if (showDurationPicker) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showDurationPicker]);

  // click outside dropdown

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
    if (exercise.selectedExercise) {
      setSelectedExercise(exercise.selectedExercise);
      setShowExerciseCard(true);
    }
  }, [exercise.selectedExercise]);

  useEffect(() => {
    if (exercise.name) {
      setSearch(exercise.name);
      setShowExerciseCard(true);
    }
  }, [exercise.name]);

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
                setResults([]);
                setSelectedExercise(null);
                setShowExerciseCard(false);
                updateExercise({ ...exercise, name: e.target.value, selectedExercise: null });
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
                      updateExercise({
                        ...exercise,
                        name: item.name,
                        selectedExercise: item,
                      });
                      setResults([]);
                      setShowDropdown(false);
                    }}
                  >
                    <div className="h-13 w-13 rounded-full bg-white flex items-center justify-center">
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt=""
                          className="h-full w-full object-contain rounded-full"
                        />
                      ) : (
                        <span className="text-xs text-gray-500">No Img</span>
                      )}
                    </div>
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
            <button
              onClick={() => {
                onDelete();
                setMenuOpen(false);
              }}
              className="block w-full px-3 py-2 hover:bg-red-900/30"
            >
              Delete
            </button>
            <button
              className="block w-full px-3 py-2 hover:bg-red-900/30"
              onClick={() => {
                onDuplicate();
                setMenuOpen(false);
              }}
            >
              Duplicate
            </button>
          </div>
        )}
      </div>

      {showExerciseCard && selectedExercise && (
        <div className="relative w-fit  ">
          <SelectedExerciseCard selectedExercise={selectedExercise} />
          <button
            className="absolute top-1 right-1"
            onClick={() => setShowExerciseCard(false)}
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="mb-3 grid grid-cols-[0.5fr_1fr_1fr_0.7fr] md:grid-cols-4 gap-2 md:gap-4 text-[10px] md:text-xs tracking-wider text-red-700 opacity-80 px-1">
        <span className="text-center">STRIKE</span>

        <span className="text-center">{isCardio ? "KM" : "HITS"}</span>

        <span className="text-center">{isCardio ? "TIME" : "BURDEN"}</span>

        <span className="text-center">MARK</span>
      </div>

      {/* Sets */}
      {exercise.sets.map((set, i) => (
        <div
          key={i}
          className="grid  grid-cols-[0.5fr_1fr_1fr_0.7fr] md:grid-cols-4 gap-2 md:gap-4 mb-2 items-center px-1"
        >
          <span className="text-center">{i + 1}.</span>

          <input aria-label={`Set ${i + 1} ${isCardio ? "distance" : "reps"}`} type="number" min="0" step="any" value={set.reps} onChange={(e) => { const updatedSets = exercise.sets.map((item, index) => index === i ? { ...item, reps: Number(e.target.value) } : item); updateExercise({ ...exercise, sets: updatedSets }); }} className="bg-[#121217] w-full rounded text-center border border-red-900/40 py-1" />

          <input aria-label={`Set ${i + 1} ${isCardio ? "duration" : "weight"}`} type={isCardio ? "text" : "number"} min="0" step="any" value={isCardio ? set.duration || "" : set.weight ?? 0} onChange={(e) => { const updatedSets = exercise.sets.map((item, index) => index === i ? { ...item, [isCardio ? "duration" : "weight"]: isCardio ? e.target.value : Number(e.target.value) } : item); updateExercise({ ...exercise, sets: updatedSets }); }} className="bg-[#121217] w-full rounded text-center border border-red-900/40 py-1" />

          <span className="flex items-center justify-center">
            {set.done ? (
              <Check className="text-red-700 drop-shadow-[0_0_6px_rgba(160,0,0,0.8)]" />
            ) : (
              <input
                type="checkbox"
                checked={set.done}
                onChange={() => {
                  const updatedSets = [...exercise.sets];

                  updatedSets[i].done = true;

                  updateExercise({
                    ...exercise,
                    sets: updatedSets,
                  });
                }}
                className="accent-red-900"
              />
            )}
          </span>
        </div>
      ))}

      {/* Add Set */}
      <div className="grid grid-cols-[0.5fr_1fr_1fr_0.7fr] md:grid-cols-4 gap-2 md:gap-4 mt-4 items-center px-1">
        <span className="text-center">{setCount}</span>

        <input
          placeholder={isCardio ? "2.5" : "6"}
          type="number"
          value={setInput.reps}
          onChange={(e) => setSetInput({ ...setInput, reps: e.target.value })}
          className="bg-[#121217] w-full rounded text-center border border-red-900/40 py-1"
        />

        {isCardio ? (
          <button
            type="button"
            onClick={() => setShowDurationPicker(true)}
            className="bg-[#121217] w-full rounded text-center border border-red-900/40 py-1"
          >
            {setInput.weight || "Set Time"}
          </button>
        ) : (
          <input
            placeholder="100"
            type="number"
            value={setInput.weight}
            onChange={(e) =>
              setSetInput({
                ...setInput,
                weight: e.target.value,
              })
            }
            className="bg-[#121217] w-full rounded text-center border border-red-900/40 py-1"
          />
        )}

        <button
          onClick={addSet}
          className="border
  border-red-900/70
  w-full
  hover:bg-red-900/30
  transition
  py-2
  text-xs md:text-sm "
        >
          + Strike
        </button>
      </div>
      {showDurationPicker && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 touch-none"
          onTouchMove={(e) => e.preventDefault()}
        >
          <div className="bg-[#0b0b0f] p-5 rounded-xl border border-red-900 w-[90%] max-w-sm">
            <h2 className="text-center text-red-700 mb-4">Select Duration</h2>

            <Picker value={duration} onChange={setDuration}>
              {Object.keys(selections).map((name) => (
                <Picker.Column key={name} name={name}>
                  {selections[name].map((option) => (
                    <Picker.Item key={option} value={option}>
                      <div className="text-white text-xl py-2">
                        {option}
                        {name === "hours"
                          ? "h"
                          : name === "minutes"
                            ? "m"
                            : "s"}
                      </div>
                    </Picker.Item>
                  ))}
                </Picker.Column>
              ))}
            </Picker>

            <button
              className="mt-5 w-full py-2 bg-red-900 rounded-lg"
              onClick={() => {
                const formatted =
                  `${duration.hours.padStart(2, "0")}:` +
                  `${duration.minutes.padStart(2, "0")}:` +
                  `${duration.seconds.padStart(2, "0")}`;

                setSetInput({
                  ...setInput,
                  weight: formatted,
                });

                setShowDurationPicker(false);
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------- Main Component -------------------- */
const Workouts = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [workoutName, setWorkoutName] = useState("");
  const [error, setError] = useState("");
  const [showWorkout, setShowWorkout] = useState(() => {
    return !!localStorage.getItem("workoutStart");
  });
  const [exercises, setExercises] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [showDiscardWorkout, setShowDiscardWorkout] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(() => {
    const savedStart = localStorage.getItem("workoutStart");
    return savedStart ? Date.now() - Number(savedStart) : 0;
  });
  const [timerRunning, setTimerRunning] = useState(false);
  const [volume, setVolume] = useState(0);
  const [sets, setSets] = useState(0);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.openDialog) {
      setShowDialog(true);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("workoutStart");
    if (saved) {
      setStartTime(Number(saved));
    }
  }, []);

  useEffect(() => {
    const savedStart = localStorage.getItem("workoutStart");
    const savedExercises = localStorage.getItem("currentWorkout");
    const savedName = localStorage.getItem("workoutName");

    if (savedName) {
      setWorkoutName(savedName);
    }

    if (savedStart) {
      const start = Number(savedStart);

      setStartTime(Number(savedStart));
      setTimerRunning(true);
      setShowWorkout(true);
      setElapsedTime(Date.now() - start);
    }

    if (savedExercises) {
      const parsed = JSON.parse(savedExercises);

      setExercises(parsed);

      // 🔥 CALCULATE volume immediately
      const result = parsed.reduce(
        (acc, ex) => {
          ex.sets.forEach((s) => {
            if (s.done) {
              // only strength exercises count toward volume
              if (s.weight !== undefined) {
                acc.volume += Number(s.weight) * Number(s.reps);
              }

              acc.sets += 1;
            }
          });

          return acc;
        },
        { volume: 0, sets: 0 },
      );

      setVolume(result.volume);
      setSets(result.sets);
    }
  }, []);

  useEffect(() => {
    const routine = location.state?.routine;
    if (!routine || localStorage.getItem("workoutStart")) return;
    const start = Date.now();
    const plannedExercises = routine.exercises.map((exercise, index) => ({
      id: `${start}-${index}`,
      name: exercise.name,
      selectedExercise: { name: exercise.name, category: exercise.category },
      sets: exercise.sets.map((set) => ({ ...set, done: false })),
    }));
    localStorage.setItem("workoutStart", String(start));
    localStorage.setItem("workoutName", routine.name);
    localStorage.setItem("currentWorkout", JSON.stringify(plannedExercises));
    setWorkoutName(routine.name); setExercises(plannedExercises); setStartTime(start);
    setTimerRunning(true); setShowWorkout(true); setElapsedTime(0); setVolume(0); setSets(0);
    window.history.replaceState({ ...window.history.state, usr: null }, "");
  }, [location.state]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!workoutName.trim()) {
      setError(
        <span className="flex gap-1 items-center">
          <CircleAlert className="w-4 h-4" />
          Name is requireda
        </span>,
      );
      return;
    }

    setError("");
    setShowDialog(false);
    setShowWorkout(true);

    //timer
    const start = Date.now();
    localStorage.setItem("workoutStart", start);
    setStartTime(start);
    setTimerRunning(true);
    localStorage.setItem("workoutName", workoutName);
  };

  useEffect(() => {
    let interval;

    if (timerRunning && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timerRunning, startTime]);

  const addExercise = () => {
    const newList = [
      ...exercises,
      { id: Date.now(), name: "", sets: [], selectedExercise: null },
    ];

    setExercises(newList);
    localStorage.setItem("currentWorkout", JSON.stringify(newList));
  };

  const updateExercise = (id, updated) => {
    setExercises((prev) => {
      const updatedList = prev.map((ex) => (ex.id === id ? updated : ex));

      localStorage.setItem("currentWorkout", JSON.stringify(updatedList));

      // 🔥 calculate volume HERE (always correct)
      const result = updatedList.reduce(
        (acc, ex) => {
          ex.sets.forEach((s) => {
            if (s.done) {
              // cardio sets don't affect lifting volume
              if (s.weight !== undefined) {
                acc.volume += Number(s.weight) * Number(s.reps);
              }

              acc.sets += 1;
            }
          });

          return acc;
        },
        { volume: 0, sets: 0 },
      );

      setVolume(result.volume);
      setSets(result.sets);

      return updatedList;
    });
  };

  const deleteExercise = (id) => {
    setExercises((prev) => {
      const updated = prev.filter((ex) => ex.id !== id);
      localStorage.setItem("currentWorkout", JSON.stringify(updated));
      return updated;
    });
  };

  const duplicateExercise = (exercise) => {
    setExercises((prev) => {
      const newExercise = {
        ...exercise,
        id: Date.now(),
        sets: exercise.sets.map((s) => ({ ...s })),
        selectedExercise: exercise.selectedExercise,
      };

      const updated = [...prev, newExercise];

      // ✅ SAVE to localStorage
      localStorage.setItem("currentWorkout", JSON.stringify(updated));

      return updated;
    });
  };

  const endWorkout = async () => {
    const cardioSeconds = exercises.reduce((total, ex) => {
      ex.sets.forEach((set) => {
        if (set.done && set.duration) {
          const [h, m, s] = set.duration.split(":").map(Number);

          total += h * 3600 + m * 60 + s;
        }
      });

      return total;
    }, 0);
    const workoutData = {
      workoutName,
      exercises,
      volume,
      duration: elapsedTime + cardioSeconds * 1000,
    };

    try {
      const res = await API.post("/workouts", workoutData);
      setTimerRunning(false);
      setStartTime(null);
      setElapsedTime(0);
      setShowWorkout(false);
      setExercises([]);
      setWorkoutName("");
      setVolume(0);
      setSets(0);
      localStorage.removeItem("workoutStart");
      localStorage.removeItem("currentWorkout");
      localStorage.removeItem("workoutName");
    } catch (err) {
      console.error(err);
    }
  };
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    return `${minutes}m ${seconds.toString().padStart(2, "0")}s`;
  };
  const discardWorkout = () => {
    setTimerRunning(false);
    setStartTime(null);
    setElapsedTime(0);
    setShowWorkout(false);
    setExercises([]);
    setWorkoutName("");
    setVolume(0);
    setSets(0);

    localStorage.removeItem("workoutStart");
    localStorage.removeItem("currentWorkout");
    localStorage.removeItem("workoutName");

    setShowDiscardWorkout(false);
    setShowDialog(false);
  };
  const DiscardWorkoutModal = () => {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-[#0a0a0a] p-5 rounded-lg w-80 border border-red-900">
          <h2 className="text-red-700 mb-4">DISCARD WORKOUT?</h2>

          <div className="flex justify-end gap-2 mt-3">
            <button
              onClick={() => setShowDiscardWorkout(false)}
              className="px-3 py-1 border"
            >
              Cancel
            </button>

            <button
              onClick={discardWorkout}
              className="px-3 py-1 bg-red-900 text-black"
            >
              YES
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative  bg-transparent min-h-screen text-[#d4c8c8] ">
      {/* HEADER */}
      <div className="flex flex-col p-6">
        <h1 className=" text-4xl  tracking-wide berserk-font leading-none">
          BATTLE
          <span className="mt-1 md:mt-0 block md:inline"> LOG</span>
        </h1>

        <p className="text-gray-500 text-sm mt-1">
          Every ritual begins with suffering.
        </p>

        {!showWorkout && (
          <div className="flex justify-center items-center flex-1 min-h-[47vh] md:min-h- 0">
            <button
              className="py-3 px-7 border border-red-900 rounded-xl hover:bg-red-900/30 transition"
              onClick={() => {
                setShowDialog(true);
              }}
            >
              Begin Ritual
            </button>
          </div>
        )}
      </div>

      {/* ACTIVE WORKOUT */}
      {showWorkout && (
        <div className="mx-6 mt-5 border relative border-red-900/60 p-2 md:p-6 rounded-xl bg-[#0b0b0f] shadow-[0_0_25px_rgba(120,0,0,0.25)]">
          {showDiscardWorkout && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <DiscardWorkoutModal />
            </div>
          )}
          <div className="flex flex-col gap-3 md:mt-4 md:flex-row md:justify-between">
            <div className="flex justify-between items-center md:block">
              <h1 className="text-2xl capitalize text-red-700">
                {workoutName}
              </h1>

              <span
                className="
      p-1 hover:text-red-500
      md:absolute md:top-2 md:right-2
    "
                onClick={() => setShowDiscardWorkout(true)}
              >
                <Trash />
              </span>
            </div>
            <div className=" text-sm flex flex-wrap gap-4 md:text-lg md:gap-7 ">
              <span>
                Volume: <span className="text-red-700">{volume} kg</span>
              </span>
              <span>
                Sets: <span className="text-red-700">{sets}</span>
              </span>
              <span>
                Duration:
                <span className="text-red-700"> {formatTime(elapsedTime)}</span>
              </span>
            </div>
          </div>
          {exercises.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              updateExercise={(updated) => updateExercise(ex.id, updated)}
              onDelete={() => deleteExercise(ex.id)}
              onDuplicate={() => duplicateExercise(ex)}
            />
          ))}
          <div className="flex flex-col mt-3 gap-2">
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 ">
          <div className="bg-[#0a0a0a] p-5 rounded-lg w-80 border border-red-900">
            <h2 className="text-red-700 mb-4">NAME YOUR BATTLE</h2>

            <form onSubmit={handleSubmit}>
              <input
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                className="w-full border px-3 py-2 mb-2 bg-[#121217] focus:outline-none focus:ring-0"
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
