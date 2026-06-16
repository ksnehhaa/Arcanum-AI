import React, { useState } from "react";
import WorkspaceSidebar from "../components/workspace/WorkspaceSidebar";
import {
  Expand,
  Minimize2,
  Cuboid,
  Map,
  Sparkles,
  Moon,
  Sun,
  Hand,
  RotateCcw,
  Box,
  SunMedium,
  Camera,
  Video,
  Maximize2,
} from "lucide-react";

const Workspace = () => {
  const [expanded, setExpanded] = useState(null);
  const [viewMode, setViewMode] = useState("3d");
  const [darkMode, setDarkMode] = useState(true);
  

  return (
    <div
  className={`
  h-screen
  p-4
  flex
  gap-4
  overflow-hidden
  transition-all
  duration-300
  ${
    darkMode
      ? "bg-[#020617]"
      : "bg-[#F8FAFC]"
  }
`}
>
  <WorkspaceSidebar darkMode={darkMode} />

  <div className="flex-1 flex gap-4"> </div>

      {/* RESTORE BUTTON */}

      {expanded && (
        <button
          onClick={() => setExpanded(null)}
          className="
          fixed
          top-5
          right-5
          z-50
          bg-purple-600
          hover:bg-purple-700
          text-white
          px-4
          py-2
          rounded-xl
          flex
          items-center
          gap-2
          "
        >
          <Minimize2 size={18} />
          Restore
        </button>
      )}

      {/* LEFT PANEL */}

      <div
        className={`
        transition-all duration-500
        ${
          expanded === "left"
            ? "w-full"
            : expanded === "right"
            ? "w-0 opacity-0"
            : "w-[40%]"
        }
      `}
      >
        <div className="h-full bg-[#111827] border border-[#1F2937] rounded-3xl p-6 overflow-y-auto">

          {/* HEADER */}

          <div className="flex justify-between items-start">

  <div>
    <div className="flex items-center gap-3">

      <h1
        className={`
        text-3xl
        font-bold
        ${
          darkMode
            ? "text-white"
            : "text-black"
        }
      `}
      >
        Green Villa Retreat
      </h1>

      <span
        className="
        px-3
        py-1
        rounded-full
        text-xs
        bg-green-500/20
        text-green-400
        "
      >
        Workspace Active
      </span>

    </div>

    <p className="text-gray-400 mt-2">
      Created • 31 May 2026 • 11:45 PM
    </p>
  </div>

  <div className="flex gap-3">

    <button
      onClick={() =>
        setDarkMode(!darkMode)
      }
      className="
      p-3
      rounded-xl
      border
      border-gray-700
      text-white
      "
    >
      {darkMode ? (
        <Sun size={18} />
      ) : (
        <Moon size={18} />
      )}
    </button>

    <button
      onClick={() => setExpanded("left")}
      className="
      p-3
      rounded-xl
      border
      border-gray-700
      hover:border-purple-500
      text-white
      "
    >
      <Expand size={18} />
    </button>

  </div>
</div>
          {/* PROJECT DETAILS */}

          <div className="mt-8">

            <h2 className="text-white text-lg font-semibold mb-4">
              Project Details
            </h2>

            <div className="grid grid-cols-2 gap-4">

              <input
                placeholder="Type of Design"
                className="workspace-input"
              />

              <input
                placeholder="Purpose"
                className="workspace-input"
              />

              <input
                placeholder="Location"
                className="workspace-input"
              />

              <input
                placeholder="Land Size"
                className="workspace-input"
              />

              <input
                placeholder="Floors"
                className="workspace-input"
              />

              <input
                placeholder="Budget"
                className="workspace-input"
              />

              <input
                placeholder="Style Preference"
                className="workspace-input"
              />

              <input
                placeholder="Built-up Area"
                className="workspace-input"
              />

            </div>
          </div>

          {/* PROMPT BOX */}

          <div className="mt-8">

            <h2 className="text-white text-lg font-semibold mb-4">
              Prompt For AI
            </h2>

            <textarea
              rows={8}
              placeholder="Describe your vision, requirements and design ideas..."
              className="
                w-full
                bg-[#171C18]
                border
                border-[#223B1F]
                rounded-2xl
                p-4
                text-white
                resize-none
                focus:outline-none
                focus:border-purple-500
              "
            />

            <button
              className="
                mt-5
                w-full
                bg-purple-600
                hover:bg-purple-700
                text-white
                py-4
                rounded-2xl
                font-semibold
                flex
                items-center
                justify-center
                gap-2
              "
            >
              <Sparkles size={18} />
              Generate Design
            </button>

          </div>

        </div>
      </div>

      {/* RIGHT PANEL */}

      <div
        className={`
        transition-all duration-500
        ${
          expanded === "right"
            ? "w-full"
            : expanded === "left"
            ? "w-0 opacity-0"
            : "w-[60%]"
        }
      `}
      >
        <div className="h-full bg-[#111827] border border-[#1F2937] rounded-3xl p-6">

          {/* TOP BAR */}

          <div className="flex justify-between items-center">

            <button
              onClick={() => setExpanded("right")}
              className="
              p-3
              rounded-xl
              border
              border-gray-700
              hover:border-purple-500
              text-white
              "
            >
              <Expand size={18} />
            </button>

            <div className="flex gap-3">

              <button
                onClick={() => setViewMode("3d")}
                className={`
                px-5 py-2 rounded-xl flex items-center gap-2
                ${
                  viewMode === "3d"
                    ? "bg-purple-600 text-white"
                    : "border border-gray-700 text-gray-300"
                }
              `}
              >
                <Cuboid size={18} />
                3D Model
              </button>

              <button
                onClick={() => setViewMode("2d")}
                className={`
                px-5 py-2 rounded-xl flex items-center gap-2
                ${
                  viewMode === "2d"
                    ? "bg-purple-600 text-white"
                    : "border border-gray-700 text-gray-300"
                }
              `}
              >
                <Map size={18} />
                2D Plan
              </button>

            </div>

          </div>

          {/* VIEWER */}

          <div
            className="
            mt-6
            h-[90%]
            rounded-3xl
            border
            border-[#1F2937]
            bg-gradient-to-br
            from-[#151B23]
            to-[#0F1318]
            flex
            items-center
            justify-center
            "
          >

            {viewMode === "3d" ? (
              <div className="text-center">

                <Cuboid
                  size={80}
                  className="text-purple-500 mx-auto"
                />

                <h2 className="text-white text-2xl mt-4">
                  3D Model Viewer
                </h2>

                <p className="text-gray-400 mt-2">
                  AI generated 3D design will appear here
                </p>

              </div>
            ) : (
              <div className="text-center">

                <Map
                  size={80}
                  className="text-purple-500 mx-auto"
                />

                <h2 className="text-white text-2xl mt-4">
                  2D Floor Plan
                </h2>

                <p className="text-gray-400 mt-2">
                  Generated architectural layout will appear here
                </p>

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default Workspace;