import React, { useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import Background from "./Background";
import { useAuth } from "../context/AuthContext";
import { LogOut, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Layout = () => {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(true);
  const handleLogout = () => {
    logout();
    navigate("/signin");
  };

  const navItems = [
    { name: "Battlefield", path: "/dashboard" },
    { name: "Training Grounds", path: "/workouts" },
    { name: "War Records", path: "/progress" },
    { name: "Fuel of War", path: "/macros" },
    { name: "Training Techniques", path: "/builder" },
  ];
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="flex">
      {!isOpen && (
        <div className="fixed top-0 left-0 w-full h-14 bg-[#0a0a0a] border-b border-red-900 flex items-center px-1 z-50 md:hidden">
          <div className="flex px-3 py-2 mb-1 justify-between w-full">
            <h1 className="ml-2 berserk text-2xl font-bold text-red-900 tracking-wide transition hover:text-red-600 hover:drop-shadow-[0_0_10px_rgba(120,0,0,0.8)] ">
              BERSERK
              <span className="text-3xl drop-shadow-[0_0_10px_rgba(120,0,0,0.9)]">
                X
              </span>
            </h1>
            <button
              onClick={() => setIsOpen(true)}
              className="text-white text-xl"
            >
              <Menu />
            </button>
          </div>
        </div>
      )}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className=" fixed inset-0
      bg-black/60
      backdrop-blur-sm
      z-50 md:hidden

      transition-opacity duration-300"
        />
      )}
      {/* SIDEBAR */}
      <aside
        className={`
    fixed left-0 top-0 h-screen w-64
    bg-[#0a0a0a]
    text-gray-300
    flex flex-col justify-between
    border-r border-red-900
    shadow-[2px_0_20px_rgba(120,0,0,0.3)]

    z-[100]

    transition-all duration-500
    ease-[cubic-bezier(0.22,1,0.36,1)]

    ${
      isOpen
        ? "translate-x-0 scale-100 opacity-100"
        : "-translate-x-full scale-95 opacity-0"
    }

    md:translate-x-0
    md:scale-100
    md:opacity-100
  `}
      >
        {/* TOP LOGO */}
        <div>
          <div className="flex items-center px-6 py-4 border-b border-red-900">
            <img className="h-10 w-10 mr-2 " src="/b.svg" alt="" />
            <h1 className="text-2xl font-bold text-red-900 tracking-wide transition hover:text-red-600 hover:drop-shadow-[0_0_10px_rgba(120,0,0,0.8)] ">
              BERSERK
              <span className="text-3xl drop-shadow-[0_0_10px_rgba(120,0,0,0.9)]">
                X
              </span>
            </h1>
          </div>

          {/* NAV ITEMS */}
          <nav className="mt-4 flex flex-col gap-2 px-4">
            {navItems.map((item) => (
              <Link
                onClick={() => setIsOpen(!isOpen)}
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
            onClick={() => {
              (navigate("/profile"), setIsOpen(!isOpen));
            }}
          >
            The Warrior
          </button>
          <button
            className="text-left px-4 py-2 hover:bg-red-800/30 rounded"
            onClick={() => {
              (navigate("/settings"), setIsOpen(!isOpen));
            }}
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
      <main
        className=" fixed inset-0 pb-24 md:pb-0
    min-h-screen text-white
    overscroll-contain
    [-webkit-overflow-scrolling:touch]
    overflow-y-scroll overflow-x-hidden
    scrollbar-hide
    transition-all duration-300

    pt-14 md:pt-0
    md:ml-64
  "
      >
        <div className="">
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.35,
              ease: "easeOut",
            }}
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
