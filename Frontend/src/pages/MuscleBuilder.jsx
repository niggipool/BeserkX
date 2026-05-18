import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import { ArrowLeft } from "lucide-react";
import { createPortal } from "react-dom";

const MuscleBuilder = () => {
  const muscle = useParams().id;

  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState([]);
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);

    API.get(`exercises/${muscle}?limit=100`)
      .then((res) => {
        setExercises(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [muscle]);

  const filteredExercises = exercises.filter((ex) =>
    ex.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="relative p-3 md:p-6 text-[#d4c8c8] min-h-screen">
      {/* HEADER */}
      <div className="mb-5">
        <input
          type="text"
          placeholder="Search technique..."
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
      <div className="flex items-end justify-between mb-5">
        <h1 className="text-4xl text-red-700 capitalize berserk-font leading-[0.9]">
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

      {/* STATES */}
      {loading ? (
        <p className="text-gray-400">Loading techniques...</p>
      ) : exercises.length === 0 ? (
        <p className="text-gray-500">No techniques discovered...</p>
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
    </div>
  );
};

export default MuscleBuilder;
