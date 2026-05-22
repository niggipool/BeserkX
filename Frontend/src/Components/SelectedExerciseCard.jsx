import React, { useState } from "react";

const SelectedExerciseCard = ({ selectedExercise }) => {
  const [showModal, setShowModal] = useState(false);

  if (!selectedExercise) return null;

  return (
    <div>
      {/* CARD */}
      <div
        onClick={() => setShowModal(true)}
        className="flex items-center py-2 mb-2 bg-[#121217] border border-red-800 w-fit px-3 pr-5 rounded-lg cursor-pointer hover:opacity-80 transition"
      >
        <img
          src={selectedExercise.thumbnail || "/fallback.png"}
          alt=""
          className="h-9 w-9 rounded-full bg-white object-c "
        />
        <span className="font-bold ml-2">{selectedExercise.name}</span>
      </div>

      {/* MODAL */}
      <div>
        {showModal && (
          <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            onClick={() => setShowModal(false)} // close on outside click
          >
            <div
              className="relative bg-[#0b0b0f] p-5 rounded-xl  w-[95%]
          sm:w-[85%]
          md:w-[60%]
          lg:w-[40%]
          xl:w-[35%] max-h-[90vh] overflow-y-auto border border-red-900/60 "
              onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
            >
              <div className="flex justify-between items-center mb-2">
                {/* NAME */}
                <h2 className="text-xl text-red-600">
                  {selectedExercise.name}
                </h2>

                {/* CLOSE */}
                <button
                  className="text-red-500 text-lg hover:font-bold"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>
              {/* VIDEO */}
              {selectedExercise.video ? (
                <video
                  src={selectedExercise.video}
                  controls
                  className="w-full rounded mb-3"
                />
              ) : (
                <p className="text-gray-500 text-sm">No video available</p>
              )}

              {/* DETAILS */}
              <p className="text-sm mb-1">
                <b>Equipment:</b> {selectedExercise.equipment}
              </p>

              <p className="text-sm mb-1">
                <b>Level:</b> {selectedExercise.level}
              </p>

              <p className="text-sm mb-1">
                <b>Primary:</b> {selectedExercise.primary_muscle}
              </p>

              <p className="text-sm mb-1">
                <b>Secondary:</b> {selectedExercise.secondary_muscle}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectedExerciseCard;
