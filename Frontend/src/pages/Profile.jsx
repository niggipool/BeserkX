import { useAuth } from "../context/AuthContext";
import { Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Stats from "../Components/Stats";
import StatsCalendar from "../Components/StatsCalendar";
import { useEffect, useState } from "react";

const Profile = () => {
  const { user, updateBodyStats } = useAuth();
  const navigate = useNavigate();
  const [editingStats, setEditingStats] = useState(false);

  const [statsForm, setStatsForm] = useState({
    weight: user?.weight || "",
    height: user?.height || "",
    age: user?.age || "",
    sex: user?.sex || "",
    activityLevel: user?.activityLevel || "",
    goal: user?.goal || "",
  });
  const handleSaveStats = async () => {
    if (
      !statsForm.weight ||
      !statsForm.height ||
      !statsForm.age ||
      !statsForm.sex ||
      !statsForm.activityLevel ||
      !statsForm.goal
    ) {
      alert("Fill all warrior stats");
      return;
    }

    const res = await updateBodyStats(statsForm);

    if (res.success) {
      setEditingStats(false);
    } else {
      alert(res.message);
    }
  };
  const bmi =
    user?.weight && user?.height
      ? (user.weight / (user.height / 100) ** 2).toFixed(1)
      : "--";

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

  const goalCalories = calculateGoalCalories(user);

  useEffect(() => {
    if (user) {
      setStatsForm({
        weight: user.weight || "",
        height: user.height || "",
        age: user.age || "",
        sex: user.sex || "",
        activityLevel: user.activityLevel || "",
        goal: user.goal || "",
      });
    }
  }, [user]);

  return (
    <div className="flex flex-col items-center min-h-screen text-[#d4c8c8] px-2">
      <div className="max-w-6xl w-full">
        {/* PROFILE CARD */}
        <div className="relative bg-[#0a0a0a] border border-red-900/30 rounded-xl px-4 sm:px-8 md:px-20 py-5 mt-6">
          {/* EDIT BUTTON */}
          <button
            className="flex items-center gap-1 absolute top-3 right-3 text-sm text-white hover:text-red-500 transition border border-red-700 px-3 py-1 rounded-xl"
            onClick={() => navigate("/settings")}
          >
            Edit <Pencil className="w-3 h-3" />
          </button>

          {/* PROFILE */}
          <div className="flex flex-col items-center">
            <img
              src={user?.profilePic}
              alt="dp"
              className="w-36 h-36 rounded-full border-2 border-red-800 shadow-[0_0_15px_rgba(120,0,0,0.6)]"
            />

            <h1 className="mt-4 text-lg tracking-wide">{user?.email}</h1>

            <p className="text-sm text-red-700 mt-1 berserk-font italic text-center leading-tight">
              "Branded&nbsp;by fate."
            </p>
          </div>

          {/* STATS */}
          <div className="flex justify-center gap-6 sm:gap-12 mt-8 text-center flex-wrap">
            <div>
              <h2 className="text-red-700 text-sm">Oaths Taken</h2>
              <p className="text-lg font-bold">0</p>
            </div>

            <div>
              <h2 className="text-red-700 text-sm">Allies</h2>
              <p className="text-lg font-bold">0</p>
            </div>

            <div>
              <h2 className="text-red-700 text-sm">Battles Fought</h2>
              <p className="text-lg font-bold">0</p>
            </div>
          </div>
        </div>

        {/* WARRIOR STATS */}
        <div className="bg-[#0a0a0a] border border-red-900/30 rounded-xl p-5 mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-red-700 text-2xl berserk-font">
              Warrior Stats
            </h2>

            <button
              onClick={() => setEditingStats(!editingStats)}
              className="text-xs border border-red-900 px-3 py-1 rounded-lg hover:bg-red-900/20"
            >
              Update
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-black/30 rounded-xl p-3">
              <p className="text-xs text-gray-500">Weight</p>

              {editingStats ? (
                <input
                  type="number"
                  value={statsForm.weight}
                  onChange={(e) =>
                    setStatsForm({
                      ...statsForm,
                      weight: e.target.value,
                    })
                  }
                  className="bg-transparent w-full outline-none text-lg"
                />
              ) : (
                <p className="text-lg">{user?.weight || "--"} kg</p>
              )}
            </div>

            <div className="bg-black/30 rounded-xl p-3">
              <p className="text-xs text-gray-500">Height</p>

              {editingStats ? (
                <input
                  type="number"
                  value={statsForm.height}
                  onChange={(e) =>
                    setStatsForm({
                      ...statsForm,
                      height: e.target.value,
                    })
                  }
                  className="bg-transparent w-full outline-none text-lg"
                />
              ) : (
                <p className="text-lg">{user?.height || "--"} cm</p>
              )}
            </div>

            <div className="bg-black/30 rounded-xl p-3">
              <p className="text-xs text-gray-500">Age</p>

              {editingStats ? (
                <input
                  type="number"
                  value={statsForm.age}
                  onChange={(e) =>
                    setStatsForm({
                      ...statsForm,
                      age: e.target.value,
                    })
                  }
                  className="bg-transparent w-full outline-none text-lg"
                />
              ) : (
                <p className="text-lg">{user?.age || "--"} </p>
              )}
            </div>

            <div className="bg-black/30 rounded-xl p-3">
              <p className="text-xs text-gray-500">Sex</p>

              {editingStats ? (
                <select
                  value={statsForm.sex}
                  onChange={(e) =>
                    setStatsForm({
                      ...statsForm,
                      sex: e.target.value,
                    })
                  }
                  className="
      w-full
     
     
      rounded-lg
    
      text-[#d4c8c8]
      outline-none
      focus:border-red-700
    "
                >
                  <option value="" className="bg-[#0a0a0a]">
                    Select
                  </option>
                  <option value="male" className="bg-[#0a0a0a]">
                    Male
                  </option>
                  <option value="female" className="bg-[#0a0a0a]">
                    Female
                  </option>
                </select>
              ) : (
                <p className="text-lg capitalize">{user?.sex || "--"}</p>
              )}
            </div>

            <div className="bg-black/30 rounded-xl p-3">
              <p className="text-xs text-gray-500">Activity</p>

              {editingStats ? (
                <select
                  value={statsForm.activityLevel}
                  onChange={(e) =>
                    setStatsForm({
                      ...statsForm,
                      activityLevel: e.target.value,
                    })
                  }
                  className="  w-full
     
     
      rounded-lg
    
      text-[#d4c8c8]
      outline-none
      focus:border-red-700"
                >
                  <option value="" className="bg-[#0a0a0a]">
                    Select
                  </option>
                  <option value="light" className="bg-[#0a0a0a]">
                    Light
                  </option>
                  <option value="moderate" className="bg-[#0a0a0a]">
                    Moderate
                  </option>{" "}
                  className="bg-[#0a0a0a]"
                  <option value="active" className="bg-[#0a0a0a]">
                    Active
                  </option>
                  <option value="very_active" className="bg-[#0a0a0a]">
                    Very Active
                  </option>
                </select>
              ) : (
                <p className="text-lg capitalize">
                  {user?.activityLevel || "--"}
                </p>
              )}
            </div>

            <div className="bg-black/30 rounded-xl p-3">
              <p className="text-xs text-gray-500">Goal</p>

              {editingStats ? (
                <select
                  value={statsForm.goal}
                  onChange={(e) =>
                    setStatsForm({
                      ...statsForm,
                      goal: e.target.value,
                    })
                  }
                  className="w-full
     
     
      rounded-lg
      md:bg-[#0a0a0a]
      
    
      text-[#d4c8c8]
      outline-none
      focus:border-red-700s"
                >
                  <option value="" className="bg-[#0a0a0a]">
                    Goal
                  </option>
                  <option value="cut" className="bg-[#0a0a0a]">
                    Cut
                  </option>
                  <option value="maintain" className="bg-[#0a0a0a]">
                    Maintain
                  </option>
                  <option value="bulk" className="bg-[#0a0a0a]">
                    Bulk
                  </option>
                </select>
              ) : (
                <p className="text-lg capitalize">{user?.goal || "--"}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-black/40 border border-red-900/20 rounded-xl p-4">
              <p className="text-xs text-gray-500">BMI</p>
              <p className="text-xl font-bold text-red-700">{bmi}</p>
            </div>

            <div className="bg-black/40 border border-red-900/20 rounded-xl p-4">
              <p className="text-xs text-gray-500">GOAL CALORIES</p>
              <p className="text-xl font-bold text-red-700">
                {goalCalories || "--"}
              </p>
            </div>
          </div>
          {editingStats && (
            <button
              onClick={handleSaveStats}
              className="
      mt-4
      w-full

      bg-red-900
      hover:bg-red-800

      py-3

      rounded-xl
    "
            >
              Save Warrior Stats
            </button>
          )}
        </div>

        {/* STATS + CALENDAR */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 items-stretch">
          <div className="lg:col-span-2 flex">
            <div className="w-full">
              <Stats />
            </div>
          </div>

          <div className="flex">
            <div className="w-full">
              <StatsCalendar />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
