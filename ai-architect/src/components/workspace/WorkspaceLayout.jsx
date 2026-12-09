import WorkspaceHeader from "./WorkspaceHeader";
import LeftPanel from "./LeftPanel";
import RightPanel from "./RightPanel";

const WorkspaceLayout = ({
  projectData,
  setProjectData,
  isGenerating,
  setIsGenerating,
  projectId,
  projectTitle,
  setProjectTitle,
  onProjectSaved,
  initialFormData,
}) => {
  return (
    <div className="min-h-screen bg-[#090B10] text-white flex flex-col">

      {/* Header */}
      <WorkspaceHeader
        projectData={projectData}
        projectId={projectId}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        onSaved={onProjectSaved}
      />

      {/* Workspace */}
      <div className="flex flex-1 overflow-hidden">

        <div className="w-[420px] border-r border-white/10">
          <LeftPanel
            setProjectData={setProjectData}
            setIsGenerating={setIsGenerating}
            isGenerating={isGenerating}
            spec={projectData?.spec}
            version={projectData?.version}
            initialFormData={initialFormData}
          />
        </div>

        {/* Right */}
        <div className="flex-1">
          <RightPanel
            projectData={projectData}
            isGenerating={isGenerating}
          />
        </div>

      </div>

    </div>
  );
};

export default WorkspaceLayout;