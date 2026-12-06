import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useMacros } from "../context/MacroContext";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const MacroBar = ({ title, current, goal }) => {
  const percentage = Math.min((current / goal) * 100, 100);

  return (
    <div>
      <div className="flex justify-between mb-2 text-sm">
        <span>{title}</span>

        <span>
          {current}/{goal}g
        </span>
      </div>

      <div className="h-3 bg-[#111] rounded-full overflow-hidden border border-red-900/30">
        <div
          className="h-full bg-red-800 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const Macros = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPortal, setShowPortal] = useState(false);
  const [macros, setMacros] = useState([]);
  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const { todayMacros, getTodayMacros, addMeal, createTodayMacros } =
    useMacros();

  const { user } = useAuth();

  const navigate = useNavigate();
  const { label, isBerserkX } = useTheme();
  useEffect(() => {
    if (!user) return;

    if (!user.bodyProfileCompleted) {
      alert(`Complete your ${label("bodyStats")} before using ${label("macros")}.`);
      navigate("/profile");
    }
  }, [user, navigate]);

  const activityMultipliers = {
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  const calculateGoalCalories = (user) => {
    if (
      !user?.weight ||
      !user?.height ||
      !user?.age ||
      !user?.sex ||
      !user?.activityLevel
    ) {
      return null;
    }

    let bmr;

    if (user.sex === "male") {
      bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age + 5;
    } else {
      bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;
    }

    let calories = bmr * activityMultipliers[user.activityLevel];

    switch (user.goal) {
      case "cut":
        calories -= 500;
        break;

      case "bulk":
        calories += 300;
        break;

      default:
        break;
    }

    return Math.round(calories);
  };

  const [ration, setRation] = useState({
    name: "",
    mealType: "snack",
    quantity: 1,
    unit: "serving",
    calories: "",
    fiber: "",
    protein: "",
    carbs: "",
    fats: "",
  });

  const totals = {
    calories: todayMacros?.consumedCalories || 0,
    protein: todayMacros?.consumedProtein || 0,
    carbs: todayMacros?.consumedCarbs || 0,
    fats: todayMacros?.consumedFats || 0,
    fiber: todayMacros?.consumedFiber || 0,
  };

  const calorieGoal = calculateGoalCalories(user);

  const proteinGoal = user?.weight ? user.weight * 2 : 0;
  const fatGoal = user?.weight ? user.weight * 0.8 : 0;

  const proteinCalories = proteinGoal * 4;
  const fatCalories = fatGoal * 9;
  const carbGoal = (calorieGoal - proteinCalories - fatCalories) / 4;

  const fibergoal = Math.round((calorieGoal / 1000) * 14);

  const getDayRange = (date) => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return {
      start: start.toISOString(),
      end: end.toISOString(),
    };
  };

  const changeDay = (direction) => {
    setSelectedDate((prev) => {
      const newDate = new Date(prev);

      newDate.setDate(newDate.getDate() + direction);

      const start = new Date(newDate);
      start.setHours(0, 0, 0, 0);

      const end = new Date(newDate);
      end.setHours(23, 59, 59, 999);

      getTodayMacros({
        start: start.toISOString(),
        end: end.toISOString(),
      });

      return newDate;
    });
  };

  useEffect(() => {
    const init = async () => {
      const res = await getTodayMacros();

      if (!res.data) {
        await createTodayMacros({
          targetCalories: calorieGoal,
          targetProtein: proteinGoal,
          targetCarbs: carbGoal,
          targetFats: fatGoal,
          targetFiber: fibergoal,
        });
      }
    };

    if (user?.bodyProfileCompleted) {
      init();
    }
  }, [user]);

  return (
    <div className="min-h-screen p-6 text-[#d4c8c8] ">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="berserk-font text-4xl ">{label("macros")}</h1>

        <p className="text-zinc-500 mt-2">
          {isBerserkX ? "A warrior marches on what he consumes." : "Track your daily nutrition and goals."}
        </p>
      </div>

      {/* DATE NAVIGATION */}
      <div
        className="
          bg-[#0b0b0f]
          border border-red-900/40
          rounded-2xl
          px-1
          py-2
          flex items-center justify-between
          mb-3
        "
      >
        <button
          onClick={() => changeDay(-1)}
          className="
            p-2
            rounded-xl
            hover:bg-red-900/20
            transition
          "
        >
          <ChevronLeft />
        </button>

        <div className="text-center">
          <p className="text-red-700 text-sm">{label("foodLog")}</p>

          <h2 className="text-lg font-bold">
            {selectedDate.toLocaleDateString("en-IN", {
              weekday: "short",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h2>
        </div>

        <button
          onClick={() => changeDay(1)}
          disabled={isToday}
          className={`
    p-2
    rounded-xl
    transition

    ${isToday ? "opacity-40 cursor-not-allowed" : "hover:bg-red-900/20"}
  `}
        >
          <ChevronRight />
        </button>
      </div>

      <div className="flex justify-center mb-6">
        <button
          onClick={() => setSelectedDate(new Date())}
          className="
            px-4
            py-2
            border
            border-red-900/40
            rounded-xl
            text-sm
            hover:bg-red-900/20
            transition
          "
        >
          Return To Today
        </button>
      </div>

      <div className="bg-[#0b0b0f] border border-red-900/40 rounded-2xl p-6 mb-8">
        <div className="flex justify-between mb-3">
          <span className="text-lg">Calories Consumed</span>

          <span className="text-red-700 font-bold">
            {totals.calories}/{calorieGoal}
          </span>
        </div>

        <div className="h-4 bg-black rounded-full overflow-hidden border border-red-900/30">
          <div
            className="h-full bg-red-800"
            style={{
              width: `${(totals.calories / calorieGoal) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#0b0b0f] border border-red-900/40 rounded-xl p-4 text-center">
          <p className="text-red-700 text-sm">Fiber</p>

          <h2 className="text-2xl font-bold">{totals.fiber}g</h2>
        </div>

        <div className="bg-[#0b0b0f] border border-red-900/40 rounded-xl p-4 text-center">
          <p className="text-red-700 text-sm">Protein</p>

          <h2 className="text-2xl font-bold">{totals.protein}g</h2>
        </div>

        <div className="bg-[#0b0b0f] border border-red-900/40 rounded-xl p-4 text-center">
          <p className="text-red-700 text-sm">Carbs</p>

          <h2 className="text-2xl font-bold">
            {Number(totals.carbs).toFixed(1)}g
          </h2>
        </div>

        <div className="bg-[#0b0b0f] border border-red-900/40 rounded-xl p-4 text-center">
          <p className="text-red-700 text-sm">Fat</p>

          <h2 className="text-2xl font-bold">{totals.fats}g</h2>
        </div>
      </div>

      {/* MACROS */}
      <div className="bg-[#0b0b0f] border border-red-900/40 rounded-2xl p-6 mb-8">
          <h2 className="text-xl text-red-700 mb-6">Today's {isBerserkX ? "Rations" : "Meals"}</h2>

        <div className="space-y-6">
          <MacroBar
            title="Protein"
            current={totals.protein}
            goal={proteinGoal}
          />

          <MacroBar
            title="Carbs"
            current={Number(totals.carbs).toFixed(1)}
            goal={carbGoal}
          />

          <MacroBar title="Fat" current={totals.fats} goal={fatGoal} />

          <MacroBar title="FIber" current={totals.fiber} goal={fibergoal} />
        </div>
      </div>

      {/* FOOD LIST */}
      <div className="bg-[#0b0b0f] border border-red-900/40 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl text-red-700">{isBerserkX ? "Rations Logged" : "Meals Logged"}</h2>

          {isToday && (
            <button
              onClick={() => setShowPortal(true)}
              className="
      px-4
      py-2
      bg-[#7a0000]
      rounded-xl
      hover:bg-[#8d0000]
      transition
    "
            >
              {isBerserkX ? "Add Ration" : "Add Meal"}
            </button>
          )}
        </div>

        <div className="space-y-4">
          {todayMacros?.meals?.map((food, i) => (
            <div
              key={i}
              className="
                border
                border-red-900/30
                rounded-xl
                p-4
                bg-black/30
              "
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-lg">{food.name}</h3>

                  <p className="text-xs text-red-700 capitalize">
                    {food.mealType} • {food.quantity} {food.unit}
                  </p>
                </div>

                <span className="text-red-800">{food.calories} kcal</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 mt-3 gap-3 text-sm text-zinc-400">
                <span>Protein: {food.protein}g</span>

                <span>Carbs: {Number(totals.carbs).toFixed(1)}g</span>

                <span>Fat: {food.fats}g</span>

                <span>Fiber: {food.fiber}g</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QUOTE */}
      <p className="text-center text-zinc-500 italic mt-8">
        {isBerserkX ? "Strength is forged one meal at a time." : "Track your meals to stay on top of your goals."}
      </p>
      {showPortal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
          <div
            className="
        w-full
        max-w-md
        bg-[#0b0b0f]
        border
        border-red-900/40
        rounded-3xl
        p-6
        shadow-[0_0_40px_rgba(120,0,0,0.2)]
      "
          >
            <h2 className="text-2xl text-red-700 mb-6 text-center">
              {isBerserkX ? "Add Ration" : "Add Meal"}
            </h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Food Name"
                value={ration.name}
                onChange={(e) =>
                  setRation({
                    ...ration,
                    name: e.target.value,
                  })
                }
                className="
            w-full
            bg-black
            border
            border-red-900/30
            rounded-xl
            px-4
            py-3
            outline-none
          "
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Quantity"
                  value={ration.quantity}
                  onChange={(e) =>
                    setRation({
                      ...ration,
                      quantity: e.target.value,
                    })
                  }
                  className="
      bg-black
      border
      border-red-900/30
      rounded-xl
      px-4
      py-3
      outline-none
    "
                />

                <select
                  value={ration.unit}
                  onChange={(e) =>
                    setRation({
                      ...ration,
                      unit: e.target.value,
                    })
                  }
                  className="
      bg-black
      border
      border-red-900/30
      rounded-xl
      px-4
      py-3
      outline-none
    "
                >
                  <option value="serving">Serving</option>
                  <option value="g">Grams</option>
                  <option value="ml">ML</option>
                  <option value="pcs">Pieces</option>
                </select>
              </div>

              <select
                value={ration.mealType}
                onChange={(e) =>
                  setRation({
                    ...ration,
                    mealType: e.target.value,
                  })
                }
                className="
    w-full
    bg-black
    border
    border-red-900/30
    rounded-xl
    px-4
    py-3
    outline-none
  "
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>

              <input
                type="number"
                placeholder="Calories"
                value={ration.calories}
                onChange={(e) =>
                  setRation({
                    ...ration,
                    calories: e.target.value,
                  })
                }
                className="
            w-full
            bg-black
            border
            border-red-900/30
            rounded-xl
            px-4
            py-3
            outline-none
          "
              />

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input
                  type="number"
                  placeholder="Protein"
                  value={ration.protein}
                  onChange={(e) =>
                    setRation({
                      ...ration,
                      protein: e.target.value,
                    })
                  }
                  className="
              bg-black
              border
              border-red-900/30
              rounded-xl
              px-3
              py-3
              outline-none
            "
                />

                <input
                  type="number"
                  placeholder="Carbs"
                  value={ration.carbs}
                  onChange={(e) =>
                    setRation({
                      ...ration,
                      carbs: e.target.value,
                    })
                  }
                  className="
              bg-black
              border
              border-red-900/30
              rounded-xl
              px-3
              py-3
              outline-none
            "
                />

                <input
                  type="number"
                  placeholder="Fiber"
                  value={ration.fiber}
                  onChange={(e) =>
                    setRation({
                      ...ration,
                      fiber: e.target.value,
                    })
                  }
                  className="
    bg-black
    border
    border-red-900/30
    rounded-xl
    px-3
    py-3
    outline-none
  "
                />

                <input
                  type="number"
                  placeholder="Fat"
                  value={ration.fats}
                  onChange={(e) =>
                    setRation({
                      ...ration,
                      fats: e.target.value,
                    })
                  }
                  className="
              bg-black
              border
              border-red-900/30
              rounded-xl
              px-3
              py-3
              outline-none
            "
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowPortal(false)}
                  className="
              flex-1
              py-3
              border
              border-red-900/40
              rounded-xl
            "
                >
                  Cancel
                </button>

                <button
                  onClick={async () => {
                    const quantity = Number(ration.quantity) || 1;

                    const multiplier = ration.unit === "pcs" ? quantity : 1;
                    const round1 = (num) => Math.round(num * 10) / 10;

                    const res = await addMeal({
                      name: ration.name,
                      mealType: ration.mealType,
                      quantity,
                      unit: ration.unit,

                      calories: round1(Number(ration.calories) * multiplier),
                      protein: round1(Number(ration.protein) * multiplier),
                      carbs: round1(Number(ration.carbs) * multiplier),
                      fats: round1(Number(ration.fats) * multiplier),
                      fiber: round1(Number(ration.fiber) * multiplier),
                    });

                    if (res.success) {
                      setRation({
                        name: "",
                        mealType: "snack",
                        quantity: 1,
                        unit: "serving",

                        calories: "",
                        protein: "",
                        carbs: "",
                        fats: "",
                        fiber: "",
                      });

                      setShowPortal(false);
                    }
                  }}
                  className="
              flex-1
              py-3
              bg-[#7a0000]
              rounded-xl
              hover:bg-[#8d0000]
            "
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Macros;
