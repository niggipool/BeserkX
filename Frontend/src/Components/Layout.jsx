import React from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import Background from "./Background";
import { useAuth } from "../context/AuthContext";
import { LogOut } from "lucide-react";

const Layout = () => {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/signin");
  };

  const navItems = [
    { name: "Battlefield", path: "/dashboard" },
    { name: "Training Grounds", path: "/workouts" },
    { name: "War Records", path: "/progress" },
    { name: "Fuel of War", path: "/calories" },
    { name: "Training Techniques", path: "/builder" },

    
  ];

  return (
    <div className="flex">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0a0a0a] text-gray-300 flex flex-col justify-between border-r border-red-900 shadow-[2px_0_20px_rgba(120,0,0,0.3)]">
        {/* TOP LOGO */}
        <div>
          <div className="flex items-center px-6 py-4 border-b border-red-900">
            <img className="h-10 w-10 mr-2 " src="/b.svg" alt="" />
            <h1 className="text-2xl font-bold text-red-800 tracking-wide transition hover:text-red-600 hover:drop-shadow-[0_0_10px_rgba(120,0,0,0.8)] ">
              BERSERK
              <span className="text-3xl ml-1 drop-shadow-[0_0_10px_rgba(120,0,0,0.9)]">
                X
              </span>
            </h1>
          </div>

          {/* NAV ITEMS */}
          <nav className="mt-4 flex flex-col gap-2 px-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2 rounded-md transition-all
                  ${
                    pathname === item.path
                      ? "bg-red-900 text-white shadow-[0_0_10px_rgba(120,0,0,0.7)]"
                      : "hover:bg-red-800/30 hover:text-white"
                  }
                `}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* BOTTOM SECTION */}
        <div className="px-4 py-4 border-t border-red-900 flex flex-col gap-2">
          <button
            className="text-left px-4 py-2 hover:bg-red-800/30 rounded"
            onClick={() => navigate("/profile")}
          >
            The Warrior
          </button>
          <button
            className="text-left px-4 py-2 hover:bg-red-800/30 rounded"
            onClick={() => navigate("/settings")}
          >
            Forge Settings
          </button>
          <div className="flex items-center">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-700 hover:bg-red-900/40 rounded"
            >
              Abandon the Struggle
              <LogOut className="w-5 h-5 stroke-red-700" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-64 w-full min-h-screen bg-black text-white">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
