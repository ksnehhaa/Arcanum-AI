import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiGrid,
  FiUser,
  FiInfo,
  FiSettings,
  FiHelpCircle,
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
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get("tab");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const menuItems = [
    {
      name: "Dashboard",
      icon: <FiGrid />,
      path: "/dashboard",
      active: location.pathname === "/dashboard",
    },
    {
      name: "My Profile",
      icon: <FiUser />,
      path: "/settings?tab=profile",
      active: location.pathname === "/settings" && tab === "profile",
    },
    {
      name: "Info",
      icon: <FiInfo />,
      path: "/info",
      active: location.pathname === "/info",
    },
    {
      name: "Settings",
      icon: <FiSettings />,
      path: "/settings",
      active: location.pathname === "/settings" && tab !== "profile",
    },
    {
      name: "Help",
      icon: <FiHelpCircle />,
      path: "/help",
      active: location.pathname === "/help",
    },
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
              ? "bg-[#121613]/95 backdrop-blur-xl text-stone-200 border-r border-white/5"
              : "bg-[#1F3A1E] text-[#F4F2ED]"
          }
        `}
      >
<div className="relative h-full flex flex-col justify-between px-6 py-8 overflow-hidden">
<div
  className="
    absolute
    -top-24
    -left-24
    w-72
    h-72
    rounded-full
    bg-emerald-500/30
    blur-[120px]
    pointer-events-none
  "
/>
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

            {/* USER SECTION */}
<div className="mb-10 flex items-center gap-4">
  <div
    className="
      w-12
      h-12
      rounded-2xl
      bg-emerald-500/10
      border
      border-emerald-500/20
      flex
      items-center
      justify-center
      text-emerald-400
      font-bold
      text-lg
    "
  >
    {user?.username?.charAt(0)?.toUpperCase() || "U"}
  </div>

  <div>
    <h3 className="font-semibold text-sm">
      {user?.username}
    </h3>

    <p className="text-xs text-stone-500">
      Architect
    </p>
  </div>
</div>

            {/* NAVIGATION */}
            <nav className="flex flex-col gap-3">
              {menuItems.map((item) => {
                const active = item.active;

                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.path)}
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
                      transition-all duration-300 hover:translate-x-2 hover:scale-[1.02]
                      ${
                        active
                          ? "bg-[#223B1F] text-white shadow-lg border border-emerald-500/20"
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
                transition-all duration-300 hover:scale-[1.02]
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
              onClick={handleLogout}
              className="
  flex
  items-center
  gap-4
  h-12
  px-4
  rounded-xl
  text-sm
  border
  border-transparent
  transition-all
  duration-300
  hover:bg-red-500/10
  hover:text-red-400
  hover:border-red-500/20
  hover:shadow-[0_0_20px_rgba(239,68,68,0.20)]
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