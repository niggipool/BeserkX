import React from "react";
import { Outlet, Link, useLocation } from "react-router-dom";

const Layout = () => {
  const { pathname } = useLocation();

  const navItems = [
    { name: "Battlefield", path: "/dashboard", icon: "⚔️" },
    { name: "Training Grounds", path: "/workouts", icon: "🩸" },
    { name: "War Records", path: "/progress", icon: "📜" },
    { name: "Fuel of War", path: "/calories", icon: "🔥" },
  ];

  return (
    <div className="flex">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0a0a0a] text-gray-300 flex flex-col justify-between border-r border-red-900">

        {/* TOP LOGO */}
        <div>
          <div className="flex items-center gap-2 px-6 py-4 border-b border-red-900">
            <img className="h-10 w-10" src="/b.svg" alt="" />
            <h1 className="text-2xl font-bold text-red-800 tracking-wide">
              BERSERKX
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
                <span>{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* BOTTOM SECTION */}
        <div className="px-4 py-4 border-t border-red-900 flex flex-col gap-2">
          <button className="text-left px-4 py-2 hover:bg-red-800/30 rounded">
            👤 The Warrior
          </button>
          <button className="text-left px-4 py-2 hover:bg-red-800/30 rounded">
            ⚙️ Forge Settings
          </button>
          <button className="text-left px-4 py-2 text-red-700 hover:bg-red-900/40 rounded">
            🚪 Abandon the Struggle
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-64 w-full min-h-screen bg-black text-white p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;