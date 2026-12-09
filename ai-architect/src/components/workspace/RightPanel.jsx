import React, { useState } from "react";
import FloorCanvas from "../FloorPlan/FloorCanvas";
import Scene3D from "../FloorPlan/Scene3D";
import {FiMaximize2, FiZoomIn, FiZoomOut, FiRefreshCw, FiImage, FiBox} from"react-icons/fi";
const RightPanel = ({
  projectData,
  isGenerating,
}) => {
  const [view, setView] = useState("2D");
  const [zoom, setZoom] = useState(1);
  return (
    <div className="h-full bg-[#090D13] flex flex-col">
      {/* TOP TOOLBAR */}
      <div
        className="
        h-16
        px-8
        border-b
        border-white/10
        flex
        items-center
        justify-between
        "
         >
        {/* LEFT */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView("2D")}
            className={`
            h-10
            px-5
            rounded-xl
            text-sm
            transition-all
            duration-300

            ${
              view === "2D"
                ? "bg-emerald-500 text-black font-semibold shadow-lg shadow-emerald-500/20"
                : "bg-[#161C24] text-zinc-400 hover:text-white"
            }
            `}
          >
            2D View
          </button>
          <button
            onClick={() => setView("3D")}
            className={`
            h-10
            px-5
            rounded-xl
            text-sm
            transition-all
            duration-300

            ${
              view === "3D"
                ? "bg-emerald-500 text-black font-semibold shadow-lg shadow-emerald-500/20"
                : "bg-[#161C24] text-zinc-400 hover:text-white"
            }
            `}
          >
            3D View
          </button>
        </div>
        {/* RIGHT */}
        <div className="flex items-center gap-3">
          <button
  onClick={() => setZoom((z) => Math.min(z + 0.2, 3))}
            className="
            w-10
            h-10
            rounded-xl
            bg-[#161C24]
            hover:bg-[#1D2430]
            transition-all
            flex
            items-center
            justify-center
            "
          >
            <FiZoomIn />
          </button>

          <button
  onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))}
            className="
            w-10
            h-10
            rounded-xl
            bg-[#161C24]
            hover:bg-[#1D2430]
            transition-all
            flex
            items-center
            justify-center
            "
          >
            <FiZoomOut />
          </button>
          <button
            className="
            w-10
            h-10
            rounded-xl
            bg-[#161C24]
            hover:bg-[#1D2430]
            transition-all
            flex
            items-center
            justify-center
            "
          >
            <FiRefreshCw />
          </button>
          <button
            className="
            w-10
            h-10
            rounded-xl
            bg-[#161C24]
            hover:bg-[#1D2430]
            transition-all
            flex
            items-center
            justify-center
            "
          >
            <FiMaximize2 />
          </button>
        </div>
      </div>
      {/* PREVIEW AREA */}
      <div className="flex-1 p-8">
        {/* PREVIEW CANVAS */}
        <div
          className="
          relative
          h-full
          rounded-3xl
          overflow-hidden
          border
          border-white/10
          bg-[#0F141D]
          shadow-2xl
          "
        >
          {/* GRID BACKGROUND */}
          <div
            className="
            absolute
            inset-0
            opacity-[0.05]
            "
            style={{
              backgroundImage: `
                linear-gradient(to right, white 1px, transparent 1px),
                linear-gradient(to bottom, white 1px, transparent 1px)
              `,
              backgroundSize: "32px 32px",
            }}
          />
          {/* SCAN LINES */}
          <div
            className="
            absolute
            inset-0
            overflow-hidden
            pointer-events-none
            "
          >
            <div
              className="
              absolute
              top-20
              left-[-40%]
              w-[180%]
              h-px
              bg-emerald-400/10
              animate-pulse
              "
            />
            <div
              className="
              absolute
              bottom-28
              left-[-40%]
              w-[180%]
              h-px
              bg-white/5
              animate-pulse
              "
            />
          </div>
          {/* GLOW */}
          <div
            className="
            absolute
            top-1/2
            left-1/2
            w-[450px]
            h-[450px]
            rounded-full
            bg-emerald-500/10
            blur-[120px]
            -translate-x-1/2
            -translate-y-1/2
            "
          />
          {projectData?.rooms && view === "2D" ? (

<div className="absolute inset-0 p-6">

    <FloorCanvas rooms={projectData.rooms} walls={projectData.walls} />

</div>

) : projectData?.rooms && view === "3D" ? (

<div className="absolute inset-0 p-6">

    <Scene3D rooms={projectData.rooms} walls={projectData.walls} />

</div>

) : projectData?.generatedImage ? (

<div className="absolute inset-0 flex items-center justify-center overflow-hidden">

    <img
        src={projectData.generatedImage}
        alt="Generated Architecture"
        style={{
            transform: `scale(${zoom})`,
            transition: "0.3s",
        }}
        className="
            max-w-[90%]
            max-h-[90%]
            object-contain
            rounded-2xl
            shadow-2xl
        "
    />

</div>

) : isGenerating ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
              <div className="w-20 h-20 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin mb-8" />
              <h2 className="text-3xl font-semibold text-white">
                Generating Architecture...
              </h2>
              <p className="mt-4 text-zinc-400 leading-7">
                Arcanum AI is understanding your prompt and generating
                an architectural concept.
              </p>
              <div className="mt-10 w-full max-w-80">
                <div className="flex justify-between text-xs text-zinc-500 mb-2">
                  <span>Progress</span>
                  <span>Processing...</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-2/3 bg-emerald-400 animate-pulse rounded-full" />
                </div>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
              <div className="flex items-center gap-3 mb-8">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
                </span>
                <span className="text-sm text-emerald-400 font-medium">AI Ready</span>
              </div>
              <div
                className="
                w-24
                h-24
                animate-pulse
                rounded-3xl
                bg-emerald-500/10
                border
                border-emerald-500/20
                flex
                items-center
                justify-center
                "
              >
                {view === "2D" ? (
                  <FiImage className="text-emerald-400 text-5xl" />
                ) : (
                  <FiBox className="text-emerald-400 text-5xl" />
                )}
              </div>
              <h2 className="mt-8 text-3xl font-semibold text-white">
                {view} Design Preview
              </h2>
              <p className="mt-3 text-zinc-500 text-sm max-w-lg leading-7">
                Fill the configuration on the left and let Arcanum AI
                generate a professional architectural concept.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default RightPanel;