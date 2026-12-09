import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ProjectCard from "../components/ProjectCard";
import { listProjects, deleteProject, updateProject } from "../api/projectApi";

import {
  FiPlus,
  FiLayout,
  FiClock,
  FiCheckCircle,
  FiHeart,
  FiMap,
} from "react-icons/fi";

const Dashboard = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("All Projects");
  const [darkMode, setDarkMode] = useState(true); 
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = JSON.parse(
  localStorage.getItem("user")
  );
  const tabs = [
    { id: "All Projects", label: "All Projects", icon: <FiLayout /> },
    { id: "Ongoing", label: "Ongoing", icon: <FiClock /> },
    { id: "Completed", label: "Completed", icon: <FiCheckCircle /> },
    { id: "Favourites", label: "Favourites", icon: <FiHeart /> },
  ];

  /* ---------------- SAVED PROJECTS ---------------- */
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

            listProjects()
      .then((data) => {
        if (cancelled) return;
        if (!Array.isArray(data.projects)) {
          throw new Error("The server sent an unexpected reply.");
        }
        setProjects(data.projects);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingProjects(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const timeAgo = (iso) => {
    const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
    const days = Math.round(hrs / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  const describe = (p) => {
    const rooms = p.summary?.roomCount ?? 0;
    const floors = p.summary?.floors ?? 1;
    return `${p.summary?.designType || "Residential"} • ${rooms} rooms • ${floors} floor${floors > 1 ? "s" : ""}`;
  };

  const visibleProjects = projects.filter((p) => {
    if (activeTab === "Ongoing") return p.status === "Ongoing";
    if (activeTab === "Completed") return p.status === "Completed";
    if (activeTab === "Favourites") return p.favourite;
    return true;
  });

  // Update the screen first; undo it if the server refuses.
  const patchProject = async (id, changes) => {
    const before = projects;
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...changes } : p)));
    try {
      await updateProject(id, changes);
    } catch (err) {
      setProjects(before);
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project? This can't be undone.")) return;
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div
      className={`h-screen w-screen flex overflow-hidden relative transition-colors duration-300 ${
        darkMode ? "bg-[#080A09]" : "bg-[#F4F1EA]"
      }`}
    >
      {/* ================= GLOBAL TECHNICAL LAYER (GRID + BLOBS) ================= */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        
        {/* The Blueprint Grid Matrix */}
        <div 
          className={`absolute inset-0 bg-[size:45px_45px] transition-all duration-500 ${
            darkMode 
              ? "bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)]" 
              : "bg-[linear-gradient(to_right,rgba(0,0,0,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.035)_1px,transparent_1px)]"
          }`} 
        />

        {/* Floating Ambient Aura 1 */}
        <div
          className={`absolute top-[-10%] right-[5%] w-[500px] h-[500px] rounded-full filter blur-[120px] opacity-25 animate-blob transition-colors duration-500 ${
            darkMode ? "bg-emerald-500/30" : "bg-emerald-600/15"
          }`}
        />
        
        {/* Floating Ambient Aura 2 */}
        <div
          className={`absolute bottom-[5%] left-[20%] w-[550px] h-[550px] rounded-full filter blur-[130px] opacity-20 animate-blob [animation-delay:4s] transition-colors duration-500 ${
            darkMode ? "bg-zinc-700/40" : "bg-amber-600/10"
          }`}
        />
      </div>
      {/* ========================================================================= */}

      {/* LEFT EDGE HOVER TRIGGER */}
      <div
        onMouseEnter={() => setSidebarOpen(true)}
        className="fixed left-0 top-0 w-4 h-screen z-40"
      />

      {/* SIDEBAR */}
      <Sidebar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* MAIN WORKSPACE SECTOR */}
<div className="flex-1 lg:ml-[320px] h-full overflow-y-auto transition-all duration-300 flex flex-col justify-start items-center z-10">

  {/* MAIN CONTAINER PLATFORM */}
  {/* FIXED: Swapped asymmetrical paddings to perfectly equal px-8 md:px-16 distributions for completely uniform left-to-right margins */}
  <div className="w-full max-w-6xl px-8 md:px-16 pb-20 flex flex-col mx-auto">
    
    {/* CRITICAL STRUCTURAL FIX: Explicit top layout spacing box to force layout down exactly below 2nd grid line */}
    <div className="h-[90px] w-full block shrink-0" />

    {/* TOP BLOCK: WELCOME CONTENT HEADLINE */}
    <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
      {/* ... keeping everything inside your headline block exactly identical ... */}
            {/* HEADER LABELS */}
            <div className="space-y-2.5 max-w-[650px]">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl backdrop-blur-md transition-colors ${
                  darkMode ? "bg-zinc-900/50 border border-zinc-800" : "bg-white/60 border border-black/[0.04]"
                }`}>
                  <FiMap className={`text-lg ${darkMode ? "text-emerald-400" : "text-[#223B1F]"}`} />
                </div>
                <h1
                  className={`text-2xl sm:text-3xl font-black tracking-tight transition-colors ${
                    darkMode ? "text-zinc-50" : "text-[#1D3523]"
                  }`}
                >
                  Welcome Back, {user?.username || "User"}
                </h1>
              </div>

              <p
                className={`text-[13px] sm:text-sm leading-relaxed font-normal transition-colors pl-1 ${
                  darkMode ? "text-zinc-400" : "text-[#556356]"
                }`}
              >
                Manage your architectural projects and AI workspace with a cleaner workflow.
              </p>
            </div>

            {/* NEW PROJECT ACTION BUTTON */}
<button
  onClick={() => navigate("/workspace")}
  className={`h-[42px] px-5 rounded-xl flex items-center justify-center gap-2 text-[11px] font-bold tracking-wider uppercase transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shrink-0 ${
    darkMode
      ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-extrabold"
      : "bg-[#223B1F] text-white hover:bg-[#1A2E18]"
  }`}
>
  <FiPlus className="text-sm stroke-[3]" />
  <span>New Project</span>
</button>
          </div>

          {/* THE DIVIDER LINE */}
          <div
            className={`border-t transition-colors duration-300 ${
              darkMode ? "border-zinc-900" : "border-black/[0.06]"
            }`}
          />

          {/* LOWER CONTENT BLOCK */}
          <div className="flex flex-col gap-y-10 mt-10">
            
            {/* SUB-FILTER HORIZONTAL STRIP SECTOR */}
            <div className="flex flex-wrap items-center gap-2.5">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-[38px] px-4 rounded-xl flex items-center justify-center gap-2 text-[12px] font-bold tracking-wide transition-all duration-200 cursor-pointer min-w-[max-content] backdrop-blur-md ${
                      isActive
                        ? darkMode
                          ? "bg-zinc-800 text-emerald-400 border border-emerald-500/30 shadow-sm"
                          : "bg-[#223B1F] text-white shadow-sm"
                        : darkMode
                        ? "bg-zinc-900/40 text-zinc-400 border border-zinc-800/60 hover:bg-zinc-800/60 hover:text-zinc-200"
                        : "bg-white/40 text-[#556356] border border-black/[0.06] hover:bg-white/80 hover:text-[#1D3523] hover:border-black/[0.2]"
                    }`}
                  >
                    <span className="text-sm opacity-90">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* COMPACT HIGH-DENSITY GRID SYSTEM */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">

              {/* CREATIVE EMPTY ACTION TILE */}
              <div
                onClick={() => navigate("/workspace")}
                className={`group aspect-square rounded-[24px] border border-dashed flex flex-col items-center justify-center text-center p-6 transition-all duration-300 cursor-pointer backdrop-blur-sm ${
                  darkMode
                    ? "border-zinc-800 bg-zinc-900/20 hover:bg-zinc-900/40 hover:border-emerald-500/40"
                    : "border-black/[0.12] bg-white/20 hover:bg-white/60 hover:border-[#223B1F]"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 ${
                    darkMode
                      ? "bg-zinc-900 text-emerald-400 border border-zinc-800 group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10"
                      : "bg-[#E8E3D9] text-[#223B1F] group-hover:bg-[#223B1F] group-hover:text-white"
                  }`}
                >
                  <FiPlus className="text-lg stroke-2" />
                </div>

                <h3
                  className={`text-[14px] font-bold tracking-tight transition-colors ${
                    darkMode ? "text-zinc-200 group-hover:text-emerald-400" : "text-[#223B1F]"
                  }`}
                >
                  Create New Project
                </h3>

                <p
                  className={`mt-2 text-[12px] max-w-[190px] leading-relaxed font-normal transition-colors ${
                    darkMode ? "text-zinc-500 group-hover:text-zinc-400" : "text-[#667267]"
                  }`}
                >
                  Start designing beautiful AI architectural spaces.
                </p>
              </div>

              {/* SAVED PROJECTS */}
              {loadingProjects && (
                <p className={`col-span-full text-sm ${darkMode ? "text-zinc-500" : "text-[#667267]"}`}>
                  Loading your projects...
                </p>
              )}

              {loadError && (
                <p className="col-span-full text-sm text-red-400">{loadError}</p>
              )}

              {!loadingProjects && !loadError && visibleProjects.length === 0 && (
                <p className={`col-span-full text-sm ${darkMode ? "text-zinc-500" : "text-[#667267]"}`}>
                  {projects.length === 0
                    ? "No saved projects yet. Generate a plan in the workspace and press Save."
                    : "Nothing in this tab yet."}
                </p>
              )}

              {visibleProjects.map((p) => (
                <ProjectCard
                  key={p.id}
                  data={{ ...p, desc: describe(p), time: timeAgo(p.updatedAt) }}
                  darkMode={darkMode}
                  onOpen={() => navigate(`/workspace?project=${p.id}`)}
                  onDelete={() => handleDelete(p.id)}
                  onToggleFavourite={() => patchProject(p.id, { favourite: !p.favourite })}
                  onToggleStatus={() =>
                    patchProject(p.id, { status: p.status === "Completed" ? "Ongoing" : "Completed" })
                  }
                />
              ))}
            </div>

          </div>

         </div>
       </div>
     </div>
  );
};

export default Dashboard;