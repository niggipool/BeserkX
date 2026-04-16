import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import API from "../api/axios";

const MuscleBuilder = () => {
  const muscle = useParams().id;
  console.log(muscle);
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState([]);

  useEffect(() => {
    setLoading(true);
    API.get(`exercises/${muscle}`)
      .then((res) => {
        console.log(res.data);
        setExercises(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [muscle]);

  return (
    <div className=" relative p-6 text-[#d4c8c8]">
      <h1 className="text-2xl text-red-700 mb-6 capitalize">
        {muscle} Training
      </h1>

      {loading ? (
        <p className="text-gray-400">Loading techniques...</p>
      ) : exercises.length === 0 ? (
        <p className="text-gray-500">No techniques discovered...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {exercises.map((ex) => (
            <div
              key={ex._id}
              className="bg-[#0f0f13] border border-red-900 rounded-xl overflow-hidden hover:shadow-[0_0_20px_rgba(120,0,0,0.4)] transition"
            >
              {ex.thumbnail && ex.thumbnail !== "None" ? (
                <img
                  src={ex.thumbnail}
                  alt={ex.name}
                  className="w-full h-40 object-fit overflow-hidden"
                />
              ) : (
                <div className="w-full h-40 flex items-center justify-center bg-[#1a1a1f]  text-center px-2">
                  <span className="text-sm font-semibold capitalize">
                    {ex.name}
                  </span>
                </div>
              )}

              <div className="p-4">
                <h2 className="text-lg mb-2 capitalize">{ex.name}</h2>

                <p className="text-sm text-gray-400">{ex.equipment}</p>

                <p className="text-xs text-red-700 mt-1 capitalize">
                  {ex.primary_muscle}
                </p>

                <button
                  onClick={() => window.open(ex.video, "_blank")}
                  className="mt-3 text-xs px-3 py-1 border border-red-900 rounded hover:bg-red-900/30"
                >
                  View Technique
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MuscleBuilder;
