import React from "react";

const SelectedExerciseCard = ({ selectedExercise }) => {
  if (!selectedExercise) return null;

  return (
    <div className="flex items-center gap-2">
      <img
        src={selectedExercise.thumbnail}
        className="h-9 w-9 rounded-full"
      />
      <span className="font-bold">{selectedExercise.name}</span>
    </div>
  );
};

export default SelectedExerciseCard;
