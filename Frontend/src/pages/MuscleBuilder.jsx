import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import { ArrowLeft, ListFilterPlus, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useTheme } from "../context/ThemeContext";

const FilterModal = ({
  showFilter,
  setShowFilter,
  selectedPrimary,
  setSelectedPrimary,
  selectedSecondary,
  setSelectedSecondary,
}) => {
  return createPortal(
    <div
      className={`
      fixed inset-0
      z-[100]

      flex items-center justify-center

      bg-black/60
      backdrop-blur-sm

      transition-all duration-300

      ${showFilter ? "opacity-100" : "opacity-0 pointer-events-none"}
    `}
      onClick={() => setShowFilter(false)}
    >
      {/* MODAL */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`
        bg-[#0a0a0a]
        border border-red-900/40

        rounded-3xl

        p-6

        w-[92%]
        max-w-md

        max-h-[85vh]
        overflow-y-auto

        shadow-[0_0_30px_rgba(120,0,0,0.25)]

        transition-all duration-300

        ${showFilter ? "scale-100 opacity-100" : "scale-95 opacity-0"}
      `}
      >
        {/* HANDLE */}
        <div className="w-14 h-1 bg-gray-700 rounded-full mx-auto mb-6" />

        {/* HEADER */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-red-700 text-xl">Filter Exercises</h2>

          <button
            onClick={() => setShowFilter(false)}
            className="
            text-gray-400
            hover:text-red-600
            transition-all
          "
          >
            <X size={22} />
          </button>
        </div>

        {/* PRIMARY */}
        <div className="mb-4">
          <label className="text-sm text-gray-400">Equipment</label>

          <select
            value={selectedPrimary}
            onChange={(e) => setSelectedPrimary(e.target.value)}
            className="
            mt-2
            w-full
            text-gray-400

            bg-[#121217]

            border border-red-900/30

            rounded-xl

            p-3

            outline-none
          "
          >
            <option value="">All</option>

            <option value="Assisted">Assisted</option>

            <option value="Assisted, Band">Assisted, Band</option>

            <option value="Assisted, Body Weight">Assisted, Body Weight</option>

            <option value="Band">Band</option>

            <option value="Barbell">Barbell</option>

            <option value="Barbell, Resistance Band">
              Barbell, Resistance Band
            </option>

            <option value="Barbell, Stability Ball">
              Barbell, Stability Ball
            </option>

            <option value="Battling Rope">Battling Rope</option>

            <option value="Body Weight">Body Weight</option>

            <option value="Body Weight, Bosu Ball">
              Body Weight, Bosu Ball
            </option>

            <option value="Bodyweight">Bodyweight</option>

            <option value="Bosu Ball">Bosu Ball</option>

            <option value="Cable">Cable</option>

            <option value="Dumbbell">Dumbbell</option>

            <option value="Dumbbell, Stability Ball">
              Dumbbell, Stability Ball
            </option>

            <option value="EZ Barbell">EZ Barbell</option>

            <option value="Hammer">Hammer</option>

            <option value="Kettlebell">Kettlebell</option>

            <option value="Kettlebell, Resistance Band">
              Kettlebell, Resistance Band
            </option>

            <option value="Leverage Machine">Leverage Machine</option>

            <option value="Leverage Machine, Resistance Band">
              Leverage Machine, Resistance Band
            </option>

            <option value="Machine">Machine</option>

            <option value="Medicine Ball">Medicine Ball</option>

            <option value="Olympic Barbell">Olympic Barbell</option>

            <option value="Other">Other</option>

            <option value="Plate">Plate</option>

            <option value="Power Sled">Power Sled</option>

            <option value="Resistance Band">Resistance Band</option>

            <option value="Resistance Band, Roll">Resistance Band, Roll</option>

            <option value="Roll">Roll</option>

            <option value="Rollball">Rollball</option>

            <option value="Rope">Rope</option>

            <option value="Sled Machine">Sled Machine</option>

            <option value="Smith Machine">Smith Machine</option>

            <option value="Stability Ball">Stability Ball</option>

            <option value="Stick">Stick</option>

            <option value="Suspension">Suspension</option>

            <option value="Trap Bar">Trap Bar</option>

            <option value="Vibrate Plate">Vibrate Plate</option>

            <option value="Weighted">Weighted</option>

            <option value="Wheel Roller">Wheel Roller</option>
          </select>
        </div>

        {/* SECONDARY */}
        <div className="mb-6">
          <label className="text-sm text-gray-400">Level</label>

          <select
            value={selectedSecondary}
            onChange={(e) => setSelectedSecondary(e.target.value)}
            className="
            mt-2
            w-full
             text-gray-400

            bg-[#121217]

            border border-red-900/30

            rounded-xl

            p-3

            outline-none
          "
          >
            <option value="">All</option>

            <option value="Beginner">Beginner</option>

            <option value="Intermediate">Intermediate</option>

            <option value="advanced">Advanced</option>
          </select>
        </div>

        {/* BUTTON */}
        <button
          onClick={() => setShowFilter(false)}
          className="
          w-full

          bg-red-900
          hover:bg-red-800

          py-3

          rounded-xl

          transition-all
        "
        >
          Apply Filters
        </button>
      </div>
    </div>,
    document.body,
  );
};

const MuscleBuilder = () => {
  const { isBerserkX } = useTheme();
  const muscle = useParams().id;

  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState([]);
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [selectedPrimary, setSelectedPrimary] = useState("");

  const [selectedSecondary, setSelectedSecondary] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setLoading(true);

    API.get(
      `/exercises/${muscle}?search=${debouncedSearch}&equipment=${selectedPrimary}&level=${selectedSecondary}`,
    )
      .then((res) => {
        setExercises(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [muscle, search, selectedPrimary, selectedSecondary]);

  const filteredExercises = exercises.filter((ex) => {
    const searchMatch = ex.name
      .toLowerCase()
      .includes(debouncedSearch.toLowerCase());

    const equipmentMatch = !selectedPrimary || ex.equipment === selectedPrimary;

    const levelMatch =
      !selectedSecondary ||
      ex.level?.toLowerCase() === selectedSecondary.toLowerCase();

    return searchMatch && equipmentMatch && levelMatch;
  });

  return (
    <div className="relative p-6 md:p-6 text-[#d4c8c8] min-h-screen">
      {/* HEADER */}

      <div className="flex items-end justify-between mb-5">
        <h1 className="text-4xl capitalize berserk-font leading-[0.9]">
          {muscle}
          <span className="block md:inline"> Training</span>
        </h1>

        <button
          onClick={() => navigate(-1)}
          className="
      flex items-center gap-1
      text-red-700
      hover:text-red-500
      transition
      text-sm md:text-base md:mr-5
      
    "
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>

      <div className="sticky top-0 z-50 py-1 mb-3">
        <input
          type="text"
          placeholder={isBerserkX ? "Search techniques..." : "Search exercises..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="
      w-full
      bg-[#0f0f13]
      border border-red-900/60
      rounded-xl
      px-4 py-3
      outline-none
      text-base md:text-sm
      appearance-none
      focus:border-red-700
      focus:shadow-[0_0_15px_rgba(120,0,0,0.25)]
      placeholder:text-gray-600
      transition-all
    "
        />
      </div>

      {/* STATES */}
      {exercises.length === 0 && !loading ? (
        <p className="text-gray-500">{isBerserkX ? "No techniques discovered..." : "No exercises found."}</p>
      ) : (
        <div className="grid grid-cols-2 md:flex md:flex-wrap gap-3 md:gap-6 pb-24">
          {filteredExercises.map((ex) => (
            <div
              key={ex._id}
              onClick={() => {
                setSelectedExercise(ex);
                setShowModal(true);
              }}
              className="
        group

        /* MOBILE */
        bg-[#0f0f13]
        border border-red-900/60
        rounded-2xl
        overflow-hidden
        active:scale-[0.98]
        transition-all duration-300

        /* DESKTOP OLD SIZE */
        md:w-75 md:h-98

        hover:shadow-[0_0_20px_rgba(120,0,0,0.4)]
        cursor-pointer hover:-translate-y-1
      "
            >
              {/* IMAGE */}
              <div
                className="
          bg-white
          h-36
          md:h-70
          flex items-center justify-center
          overflow-hidden
          outline-2 outline-red-900
        "
              >
                {ex.thumbnail && ex.thumbnail !== "None" ? (
                  <img
                    src={ex.thumbnail}
                    alt={muscle}
                    className="
              max-w-full max-h-full
  object-contain
  group-hover:scale-105
  transition-transform duration-300
            "
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#1a1a1f] text-center px-2">
                    <span className="font-semibold capitalize text-sm md:text-2xl">
                      {ex.name}
                    </span>
                  </div>
                )}
              </div>

              {/* CONTENT */}
              <div className="p-3 md:p-4">
                <h2 className="font-semibold text-sm md:text-lg capitalize leading-tight">
                  {ex.name}
                </h2>

                <p className="text-[10px] md:text-xs text-red-700 mt-1 capitalize">
                  {muscle}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {showModal &&
        selectedExercise &&
        createPortal(
          <div
            className="
        fixed inset-0
        z-[9999]
        bg-black/70
        flex items-center justify-center
        p-3
      "
            onClick={() => setShowModal(false)}
          >
            <div
              className="
          relative
          bg-[#0b0b0f]
          p-5
          rounded-xl
          w-[95%]
          sm:w-[85%]
          md:w-[60%]
          lg:w-[40%]
          xl:w-[35%]
          max-h-[90vh]
          overflow-y-auto
          border border-red-900/60
        "
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl text-red-600">
                  {selectedExercise.name}
                </h2>

                <button
                  className="text-red-500 text-lg hover:font-bold"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>

              {selectedExercise.video ? (
                <video
                  src={selectedExercise.video}
                  controls
                  playsInline
                  className="w-full rounded mb-3"
                />
              ) : (
                <p className="text-gray-500 text-center text-2xl my-15">
                  No video available
                </p>
              )}

              <p className="text-sm mb-1 text-gray-500">
                <b>Equipment:</b> {selectedExercise.equipment}
              </p>

              <p className="text-sm mb-1 text-gray-500">
                <b>Level:</b> {selectedExercise.level}
              </p>

              <p className="text-sm mb-1 text-gray-500">
                <b>Primary:</b> {selectedExercise.primary_muscle}
              </p>

              <p className="text-sm mb-1 text-gray-500">
                <b>Secondary:</b> {selectedExercise.secondary_muscle}
              </p>
            </div>
          </div>,
          document.body,
        )}
      <FilterModal
        showFilter={showFilter}
        setShowFilter={setShowFilter}
        selectedPrimary={selectedPrimary}
        setSelectedPrimary={setSelectedPrimary}
        selectedSecondary={selectedSecondary}
        setSelectedSecondary={setSelectedSecondary}
      />
      <button
        onClick={() => setShowFilter(true)}
        className="
    flex items-center gap-2

    fixed bottom-15 right-5
    z-50

    bg-red-900/95
    hover:bg-red-800

    px-4 py-3
    rounded-2xl

    shadow-[0_0_25px_rgba(120,0,0,0.45)]

    text-white text-sm

    backdrop-blur-md

    active:scale-95
    hover:scale-105

    transition-all duration-300
  "
      >
        <ListFilterPlus size={17} />

        <span className="font-medium">Filter</span>
      </button>
    </div>
  );
};

export default MuscleBuilder;
