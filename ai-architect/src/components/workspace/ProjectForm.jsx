// ProjectForm.jsx

const ProjectForm = () => {
  return (
    <div className="grid grid-cols-2 gap-4">

      <input
        placeholder="Type of Design"
        className="input"
      />

      <input
        placeholder="Purpose"
        className="input"
      />

      <input
        placeholder="Location"
        className="input"
      />

      <input
        placeholder="Land Size"
        className="input"
      />

      <input
        placeholder="Floors"
        className="input"
      />

      <input
        placeholder="Budget"
        className="input"
      />

    </div>
  );
};

export default ProjectForm;