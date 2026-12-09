import React from "react";
import { FiFolder, FiHeart, FiTrash2 } from "react-icons/fi";

const ProjectCard = ({
  data,
  darkMode,
  onOpen,
  onDelete,
  onToggleFavourite,
  onToggleStatus,
}) => {
  return (
    <div
      onClick={onOpen}
      className={`group relative flex flex-col p-6 md:p-7 aspect-square rounded-[24px] border transition-all duration-300 ease-out will-change-transform cursor-pointer hover:-translate-y-1 ${
        darkMode
          ? "bg-[#131815] border-[#1E2A22] hover:border-emerald-500/50 hover:shadow-[0_10px_30px_-10px_rgba(16,185,129,0.15)]"
          : "bg-white border-[#DDD7CD] hover:border-[#223B1F]/40 hover:shadow-[0_12px_24px_-8px_rgba(34,59,31,0.08)]"
      }`}
    >
      {/* CARD TOP BAR STATUS ROW */}
      <div className="flex items-center justify-between">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-300 ${
            darkMode
              ? "bg-[#1E2A22] text-emerald-400 group-hover:bg-emerald-500 group-hover:text-[#0E1110]"
              : "bg-[#F4F2ED] text-[#223B1F] group-hover:bg-[#223B1F] group-hover:text-white"
          }`}
        >
          <FiFolder className="text-base" />
        </div>

        <button
          type="button"
          title={
            data.status === "Ongoing"
              ? "Click to mark as completed"
              : "Click to mark as ongoing"
          }
          onClick={(e) => {
            e.stopPropagation();
            onToggleStatus?.();
          }}
          className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-md transition-all ${
            data.status === "Ongoing"
              ? darkMode
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                : "bg-amber-50/80 text-amber-700 border border-amber-200"
              : darkMode
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-emerald-50/80 text-emerald-700 border border-emerald-200"
          }`}
        >
          {data.status}
        </button>
      </div>

      {/* TYPOGRAPHY CENTER CONTENT BODY */}
      <div className="mt-6 flex-1 flex flex-col justify-start">
        <h3
          className={`text-[16px] font-bold tracking-tight leading-snug line-clamp-2 transition-colors duration-200 ${
            darkMode
              ? "text-white group-hover:text-emerald-400"
              : "text-[#1D3523] group-hover:text-[#223B1F]"
          }`}
        >
          {data.title}
        </h3>

        <p
          className={`mt-2.5 text-[12.5px] leading-relaxed line-clamp-3 font-normal transition-colors duration-200 ${
            darkMode ? "text-[#828D84]" : "text-[#556356]"
          }`}
        >
          {data.desc}
        </p>
      </div>

      {/* EDITORIAL METRIC FOOTER BAR */}
      <div
        className={`pt-4 border-t flex items-center justify-between text-[11.5px] font-medium tracking-wide ${
          darkMode
            ? "border-[#1E2A22] text-[#636E65]"
            : "border-[#EFECE6] text-[#889489]"
        }`}
      >
        <span>Edited {data.time}</span>

        <div className="flex items-center gap-3">
          {onDelete && (
            <button
              type="button"
              title="Delete project"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className={`transition-all duration-200 active:scale-95 ${
                darkMode ? "text-[#636E65] hover:text-red-400" : "text-[#889489] hover:text-red-600"
              }`}
            >
              <FiTrash2 className="text-base stroke-[2]" />
            </button>
          )}

          <button
            type="button"
            title={data.favourite ? "Remove from favourites" : "Add to favourites"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavourite?.();
            }}
            className={`transition-all duration-200 active:scale-95 ${
              data.favourite
                ? darkMode ? "text-rose-400" : "text-rose-600"
                : darkMode ? "text-[#636E65] hover:text-rose-400" : "text-[#889489] hover:text-rose-600"
            }`}
          >
            <FiHeart
              className="text-base stroke-[2]"
              fill={data.favourite ? "currentColor" : "none"}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;