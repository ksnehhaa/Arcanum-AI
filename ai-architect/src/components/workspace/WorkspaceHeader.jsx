import { useState } from "react";
import { FiArrowLeft, FiCheckCircle, FiSave } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { createProject, updateProject } from "../../api/projectApi";

// The form fields worth keeping with a project (the server whitelists these too).
const FORM_KEYS = ["designType", "purpose", "location", "landSize", "floors", "budget", "style", "prompt"];

const WorkspaceHeader = ({
  projectData,
  projectId,
  projectTitle = "",
  setProjectTitle,
  onSaved,
}) => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const canSave = !!projectData?.spec && !saving;

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 3000);
  };

  const handleSave = async () => {
    if (!projectData?.spec) {
      showNotice("Generate a plan first");
      return;
    }

    setSaving(true);

    try {
      const formData = {};
      FORM_KEYS.forEach((key) => {
        if (projectData[key] !== undefined) formData[key] = projectData[key];
      });

      const payload = {
        title: projectTitle,
        formData,
        spec: projectData.spec,
        version: projectData.version,
      };

      const result = projectId
        ? await updateProject(projectId, payload)
        : await createProject(payload);

      onSaved?.(result.project);
      showNotice("Saved");
    } catch (error) {
      console.error(error);
      showNotice(error.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <header className="h-20 border-b border-white/10 bg-[#0D1117]/90 backdrop-blur-xl flex items-center justify-between px-8">

      {/* LEFT */}
      <div className="flex items-center gap-5">

        <button
          onClick={() => navigate("/dashboard")}
          className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all duration-300"
        >
          <FiArrowLeft className="text-lg" />
        </button>

        <div>
          <input
            value={projectTitle}
            onChange={(e) => setProjectTitle?.(e.target.value)}
            placeholder="New Project"
            maxLength={120}
            className="bg-transparent outline-none text-2xl font-bold tracking-tight w-full max-w-[420px] placeholder:text-white"
          />

          <p className="text-sm text-zinc-400 mt-1">
            AI Architecture Workspace
          </p>
        </div>

      </div>

      {/* CENTER */}
      <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">

        <FiCheckCircle className="text-emerald-400" />

        <span className="text-sm text-emerald-300">
          Workspace Active
        </span>

      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-5">

        {notice && (
          <span className="text-sm text-zinc-300">{notice}</span>
        )}

        <button
          onClick={handleSave}
          disabled={!canSave}
          className="
            flex
            items-center
            gap-2
            px-5
            h-11
            rounded-xl
            bg-emerald-500
            text-black
            font-semibold
            hover:bg-emerald-400
            disabled:opacity-50
            disabled:cursor-not-allowed
            transition-all
            duration-300
            shadow-lg
            shadow-emerald-500/20
          "
        >
          <FiSave />

          {saving ? "Saving..." : "Save"}
        </button>

        <div className="flex items-center gap-3">

          <div
            className="
              w-11
              h-11
              rounded-xl
              bg-emerald-500/15
              border
              border-emerald-500/20
              flex
              items-center
              justify-center
              font-bold
              text-emerald-400
            "
          >
            {user?.username?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="hidden md:block">
            <h3 className="text-sm font-semibold">
              {user?.username || "User"}
            </h3>

            <p className="text-xs text-zinc-500">
              Architect
            </p>
          </div>

        </div>

      </div>

    </header>
  );
};

export default WorkspaceHeader;