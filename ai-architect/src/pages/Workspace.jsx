import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import WorkspaceLayout from "../components/workspace/WorkspaceLayout";
import { getProject } from "../api/projectApi";

const Workspace = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlProjectId = searchParams.get("project");

  const [projectData, setProjectData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // The saved project that is open (null until the first Save).
  const [projectId, setProjectId] = useState(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [initialFormData, setInitialFormData] = useState(undefined);

  const [loading, setLoading] = useState(!!urlProjectId);
  const [loadError, setLoadError] = useState("");

  // Remembers which project is already on screen, so saving a new project
  // (which puts its id in the URL) doesn't trigger a pointless reload.
  const loadedId = useRef(null);

  useEffect(() => {
    if (!urlProjectId || urlProjectId === loadedId.current) return;

    let cancelled = false;
    setLoading(true);
    setLoadError("");

    getProject(urlProjectId)
      .then(({ project, plan }) => {
        if (cancelled) return;
        loadedId.current = project.id;
        setProjectId(project.id);
        setProjectTitle(project.title);
        setInitialFormData(project.formData);
        setProjectData({
          ...project.formData,
          rooms: plan.rooms,
          walls: plan.walls,
          levels: plan.floors,
          spec: plan.spec,
          version: plan.version,
          generatedModel: null,
        });
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [urlProjectId]);

  const handleProjectSaved = (project) => {
    loadedId.current = project.id;
    setProjectId(project.id);
    setProjectTitle(project.title);
    setSearchParams({ project: project.id }, { replace: true });
  };

  if (loading || loadError) {
    return (
      <div className="min-h-screen bg-[#090B10] text-white flex flex-col items-center justify-center gap-4">
        <p className={loadError ? "text-red-400" : "text-zinc-400"}>
          {loadError || "Opening project..."}
        </p>
        {loadError && (
          <button
            onClick={() => navigate("/dashboard")}
            className="px-5 h-11 rounded-xl bg-emerald-500 text-black font-semibold hover:bg-emerald-400"
          >
            Back to dashboard
          </button>
        )}
      </div>
    );
  }

  return (
    <WorkspaceLayout
      projectData={projectData}
      setProjectData={setProjectData}
      isGenerating={isGenerating}
      setIsGenerating={setIsGenerating}
      projectId={projectId}
      projectTitle={projectTitle}
      setProjectTitle={setProjectTitle}
      onProjectSaved={handleProjectSaved}
      initialFormData={initialFormData}
    />
  );
};

export default Workspace;