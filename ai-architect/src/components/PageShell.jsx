import { useState } from "react";
import Sidebar from "./Sidebar";
import { useTheme } from "../context/ThemeContext";

const PageShell = ({
  title,
  subtitle,
  icon,
  children,
  layout = "default",
}) => {
  const { darkMode, setDarkMode } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isSplit = layout === "split";

  return (
    <div
      className={`h-screen w-full flex overflow-hidden relative transition-colors duration-300 ${
        darkMode ? "bg-[#080A09]" : "bg-[#F4F1EA]"
      }`}
    >
      {/* Background grid and glow - original design */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">

        <div
          className={`absolute inset-0 bg-[size:45px_45px] transition-all duration-500 ${
            darkMode
              ? "bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)]"
              : "bg-[linear-gradient(to_right,rgba(0,0,0,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.035)_1px,transparent_1px)]"
          }`}
        />

        <div
          className={`absolute top-[-10%] right-[5%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-25 animate-blob transition-colors duration-500 ${
            darkMode ? "bg-emerald-500/30" : "bg-emerald-600/15"
          }`}
        />
      </div>

      {/* Sidebar hover trigger */}
      <div
        onMouseEnter={() => setSidebarOpen(true)}
        className="fixed left-0 top-0 w-4 h-screen z-40"
      />

      <Sidebar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main page area */}
      <main className="relative z-10 flex-1 min-w-0 w-full h-full overflow-y-auto">

        <div className="w-full min-h-full flex justify-center">

          <div
            className={`w-full ${
              isSplit ? "max-w-6xl" : "max-w-5xl"
            } px-5 sm:px-8 lg:px-12 pb-20`}
          >

            {/* Top spacing */}
            <div className="h-20 sm:h-24 w-full" />

            {/* Page heading */}
            <header
              className={`flex flex-col gap-3 ${
                isSplit
                  ? "items-start text-left mb-8 lg:mb-0"
                  : "items-center text-center mb-12"
              }`}
            >

              <div
                className={`flex items-center gap-3 ${
                  isSplit ? "justify-start" : "justify-center"
                }`}
              >

                {icon && (
                  <div
                    className={`p-3 rounded-2xl backdrop-blur-md text-xl ${
                      darkMode
                        ? "bg-zinc-900/70 border border-zinc-800 text-emerald-400"
                        : "bg-white/70 border border-black/[0.05] text-[#223B1F]"
                    }`}
                  >
                    {icon}
                  </div>
                )}

                <h1
                  className={`text-3xl sm:text-4xl font-black tracking-tight ${
                    darkMode ? "text-zinc-50" : "text-[#1D3523]"
                  }`}
                >
                  {title}
                </h1>

              </div>

              {subtitle && (
                <p
                  className={`text-sm sm:text-base max-w-xl leading-relaxed ${
                    darkMode ? "text-zinc-400" : "text-[#556356]"
                  }`}
                >
                  {subtitle}
                </p>
              )}

              {/* Small decorative divider */}
              <div className="w-16 h-1 rounded-full bg-emerald-500/70 mt-3" />

            </header>

            {/* Page content */}
            <section
              className={`w-full min-w-0 ${
                isSplit
                  ? "grid grid-cols-1 lg:grid-cols-[minmax(220px,0.75fr)_minmax(0,1.7fr)] gap-8 lg:gap-14 items-start"
                  : "flex flex-col items-center gap-8 mt-8"
              }`}
            >

              {/* Split layout heading */}
              {isSplit && (
                <div className="hidden lg:block" />
              )}

              {/* Actual page content */}
              <div
                className={`w-full min-w-0 ${
                  isSplit ? "lg:col-start-2" : ""
                }`}
              >
                {children}
              </div>

            </section>

          </div>
        </div>
      </main>
    </div>
  );
};

export default PageShell;