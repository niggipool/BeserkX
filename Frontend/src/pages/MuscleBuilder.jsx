import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";

const MuscleBuilder = () => {
  const muscle = useParams().id;
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState([]);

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

  return (
    <div className=" relative p-6 text-[#d4c8c8] h-full">
      <h1 className="text-2xl text-red-700 mb-6 capitalize">
        {muscle} Training
      </h1>

      {loading ? (
        <p className="text-gray-400">Loading techniques...</p>
      ) : exercises.length === 0 ? (
        <p className="text-gray-500">No techniques discovered...</p>
      ) : (
        <div className="flex gap-6 flex-wrap ">
          {exercises.map((ex) => (
            <div
              key={ex._id}
              className="w-75 h-98 bg-[#0f0f13] outline-2 border border-red-900 outline-red-900 rounded-xl overflow-hidden hover:shadow-[0_0_20px_rgba(120,0,0,0.4)] transition"
            >
              <div className=" bg-white overflow-hidden h-70 flex items-center justify-center outline-2 outline-red-900">
                {ex.thumbnail && ex.thumbnail !== "None" ? (
                  <img
                    src={ex.thumbnail}
                    alt={muscle}
                    className="max-w-full max-h-full object-contain "
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#1a1a1f] text-center px-2">
                    <span className="font-semibold capitalize text-2xl">
                      {ex.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-50% p-4">
                <h2 className=" font-semibold text-lg  capitalize">
                  {ex.name}
                </h2>

                <p className="text-xs text-red-700 mt-1 capitalize">{muscle}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MuscleBuilder;
