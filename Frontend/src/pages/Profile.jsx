import { useAuth } from "../context/AuthContext";
import { Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Stats from "../Components/Stats";
import StatsCalendar from "../Components/StatsCalendar";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center min-h-screen text-[#d4c8c8] px-2">
      <div className="max-w-6xl w-full">
        {/* PROFILE CARD */}
        <div className="relative bg-[#0a0a0a] border border-red-900 rounded-xl px-4 sm:px-8 md:px-20 py-5 mt-6">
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
