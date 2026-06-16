import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiUser,
  FiInfo,
  FiSettings,
  FiLogOut,
  FiSun,
  FiMoon,
} from "react-icons/fi";
import arclogo from "../assets/arclogo.png";

const Sidebar = ({
  darkMode,
  setDarkMode,
  sidebarOpen,
  setSidebarOpen,
}) => {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", icon: <FiGrid /> },
    { name: "My Profile", icon: <FiUser /> },
    { name: "Info", icon: <FiInfo /> },
    { name: "Settings", icon: <FiSettings /> },
  ];

  return (
    <>
      {/* FLOATING MENU BUTTON */}
      

      {/* SIDEBAR */}
      <aside
        onMouseEnter={() => setSidebarOpen(true)}
        onMouseLeave={() => setSidebarOpen(false)}
        className={`
          fixed
          left-0
          top-0
          h-screen
          w-[280px]
          z-50
          transition-all
          duration-300
          ease-out
          shadow-2xl
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
          ${
            darkMode
              ? "bg-[#121613] text-stone-200"
              : "bg-[#1F3A1E] text-[#F4F2ED]"
          }
        `}
      >
        <div className="h-full flex flex-col justify-between px-6 py-8">
          
          {/* TOP SECTION */}
          <div>
            {/* LOGO */}
            <div className="flex justify-center mb-12">
              <img
                src={arclogo}
                alt="logo"
                className="w-24 object-contain brightness-0 invert"
              />
            </div>

            {/* NAVIGATION */}
            <nav className="flex flex-col gap-3">
              {menuItems.map((item, idx) => {
                const active = item.name === "Dashboard";

                return (
                  <button
                    key={idx}
                    className={`
                      flex
                      items-center
                      gap-4
                      w-full
                      h-12
                      px-4
                      rounded-xl
                      text-sm
                      font-medium
                      transition-all
                      ${
                        active
                          ? "bg-[#223B1F] text-white shadow-md"
                          : darkMode
                          ? "text-stone-400 hover:bg-white/5 hover:text-white"
                          : "text-stone-300 hover:bg-white/10 hover:text-white"
                      }
                    `}
                  >
                    <span className="text-lg">
                      {item.icon}
                    </span>

                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* BOTTOM SECTION */}
          <div className="flex flex-col gap-3">
            {/* DARK MODE */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`
                flex
                items-center
                justify-between
                h-12
                px-4
                rounded-xl
                transition-all
                ${
                  darkMode
                    ? "bg-[#223B1F] text-amber-400"
                    : "bg-white/10 text-white"
                }
              `}
            >
              <div className="flex items-center gap-3">
                {darkMode ? <FiSun /> : <FiMoon />}

                <span className="text-sm">
                  {darkMode
                    ? "Light Mode"
                    : "Dark Mode"}
                </span>
              </div>
            </button>

            {/* LOGOUT */}
            <button
              onClick={() => navigate("/login")}
              className="
                flex
                items-center
                gap-4
                h-12
                px-4
                rounded-xl
                text-sm
                transition-all
                hover:bg-red-500/10
                hover:text-red-400
              "
            >
              <FiLogOut />

              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;