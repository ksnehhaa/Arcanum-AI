import React from "react";
import { generateArchitecture } from "../../api/architectureApi";
import { editArchitecture } from "../../api/architectureApi";
import { FiCpu, FiHome, FiMapPin, FiLayers, FiDollarSign, FiEdit3,FiZap} from "react-icons/fi";
/* ---------------- OPTIONS ---------------- */
const designTypes = [
  "Residential",
  "Commercial",
  "Villa",
  "Office",
  "Apartment",
];
const purposes = [
  "Private Living",
  "Rental",
  "Luxury",
  "Vacation Home",
];
const budgets = [
  "Low",
  "Medium",
  "High",
  "Luxury",
];
const styles = [
  "Modern Tropical",
  "Minimal",
  "Contemporary",
  "Industrial",
  "Japanese",
  "Mediterranean",
  "Classic",
];
const aiTips = [
  "Mention architectural style.",
  "Include number of floors & rooms.",
  "Mention climate & location.",
  "Specify materials and colors.",
  "Describe landscape if required.",
];
/* ---------------- INPUT COMPONENT ---------------- */
const InputField = ({
  icon,
  label,
  placeholder,
  name,
  value,
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-[10px] tracking-wide text-zinc-400 font-normal">
        {icon}
        {label}
      </label>
      <input
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="
        w-full
        h-10
        rounded-xl
        bg-[#171C24]
        border
        border-white/10
        px-3.5
        text-[13px]
        text-zinc-200
        font-light
        placeholder:text-zinc-600
        outline-none
        transition-all
        duration-300
        hover:border-white/20
        focus:border-emerald-400
        focus:ring-4
        focus:ring-emerald-500/10
        "
      />
    </div>
  );
};
/* ---------------- SELECT COMPONENT ---------------- */
const SelectField = ({
  icon,
  label,
  children,
  name,
  value,
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-[10px] tracking-wide text-zinc-400 font-normal">
        {icon}
        {label}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="
        w-full
        h-10
        rounded-xl
        bg-[#171C24]
        border
        border-white/10
        px-3.5
        text-[13px]
        text-zinc-200
        font-light
        outline-none
        transition-all
        duration-300
        hover:border-white/20
        focus:border-emerald-400
        focus:ring-4
        focus:ring-emerald-500/10
        "
      >
        {children}
      </select>
    </div>
  );
};
/* ---------------- LEFT PANEL ---------------- */
const LeftPanel = ({
  setProjectData,
  setIsGenerating,
  isGenerating,
  spec,
  version,
  initialFormData,
}) => {
  const [formData, setFormData] = React.useState({
  designType: "Residential",
  purpose: "Private Living",
  location: "",
  landSize: "",
  floors: "",
  budget: "Medium",
  style: "Modern Tropical",
  prompt: "",
  ...initialFormData,
});
const handleChange = (e) => {
  setFormData((prev) => ({
    ...prev,
    [e.target.name]: e.target.value,
  }));
};
const handleGenerate = async () => {
  if (!formData.prompt.trim()) {
    alert("Please describe your architecture idea.");
    return;
  }

  try {
    setIsGenerating(true);

        const result = await generateArchitecture(formData);

    if (!result.success) {
      throw new Error(result.message || "Generation failed");
    }

    setProjectData({
      ...formData,
      rooms: result.rooms,
      walls: result.walls,
      spec: result.spec,
      version: result.version,
      generatedModel: null,
    });

  } catch (error) {
    console.error(error);
    alert("Generation failed.");
  } finally {
    setIsGenerating(false);
  }
};

const [editInstruction, setEditInstruction] = React.useState("");
const [isEditing, setIsEditing] = React.useState(false);
const [editMessage, setEditMessage] = React.useState("");

const handleEdit = async () => {
  if (!editInstruction.trim() || !spec) return;

  try {
    setIsEditing(true);
    setEditMessage("");

    const result = await editArchitecture(spec, editInstruction, version);

    if (!result.success) {
      throw new Error(result.message || "Edit failed");
    }

    setEditMessage(result.message || "");

    if (result.unchanged) return;

    setProjectData((prev) => ({
      ...prev,
      rooms: result.rooms,
      walls: result.walls,
      spec: result.spec,
      version: result.version,
    }));
    setEditInstruction("");
  } catch (error) {
    console.error(error);
    alert("Edit failed.");
  } finally {
    setIsEditing(false);
  }
};

  return (
    <div className="h-full overflow-y-auto bg-[#0B1017] px-6 py-6">
      {/* HEADER */}
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <FiCpu className="text-emerald-400 text-xl" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Project Configuration
            </h1>
            <p className="text-[13px] text-zinc-500 font-light mt-1">
              Configure your project before AI starts designing.
            </p>
          </div>
        </div>
      </div>
      {/* FORM CARD */}
      <div
        className="
        rounded-2xl
        border
        border-white/10
        bg-white/[0.03]
        backdrop-blur-xl
        shadow-xl
        shadow-black/20
        p-5
        space-y-5
        "
      >
        {/* ROW 1 */}
        <div className="grid grid-cols-2 gap-4">
          <SelectField
  name="designType"
  value={formData.designType}
  onChange={handleChange}
  label="Design Type"
  icon={<FiHome className="text-emerald-400" />}
>
            {designTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </SelectField>
          <SelectField
  name="purpose"
  value={formData.purpose}
  onChange={handleChange}
  label="Purpose"
  icon={<FiLayers className="text-emerald-400" />}
>
            {purposes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </SelectField>
        </div>
        {/* ROW 2 */}
        <div className="grid grid-cols-2 gap-4">
          <InputField
name="location"
value={formData.location}
onChange={handleChange}
label="Area / Location"
placeholder="Goa, India"
icon={<FiMapPin className="text-emerald-400" />}
/>
          <InputField
  name="landSize"
  value={formData.landSize}
  onChange={handleChange}
  label="Land Size"
  placeholder="1200 sq.ft"
  icon={<FiLayers className="text-emerald-400" />}
/>
        </div>
        {/* ROW 3 */}
        <div className="grid grid-cols-2 gap-4">
          <InputField
  name="floors"
  value={formData.floors}
  onChange={handleChange}
  label="Floors"
  placeholder="2"
  icon={<FiLayers className="text-emerald-400" />}
/>
          <SelectField
  name="budget"
  value={formData.budget}
  onChange={handleChange}
  label="Budget"
  icon={<FiDollarSign className="text-emerald-400" />}
>
            {budgets.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </SelectField>
        </div>
        {/* STYLE */}
        <SelectField
  name="style"
  value={formData.style}
  onChange={handleChange}
  label="Architectural Style"
  icon={<FiZap className="text-emerald-400" />}
>
          {styles.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </SelectField>
     {/* PROMPT */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[10px] tracking-wide text-zinc-400 font-normal">
            <FiEdit3 className="text-emerald-400" />
            Describe Your Vision
          </label>
          <textarea
  name="prompt"
  value={formData.prompt}
  onChange={handleChange}
            rows={6}
            placeholder="Example:
Design a modern tropical villa with large glass facades, open living spaces, an infinity pool, wooden textures, sustainable materials, 3 bedrooms, rooftop garden and abundant natural lighting."
            className="
            w-full
            rounded-2xl
            bg-[#171C24]
            border
            border-white/10
            p-4
            text-[13px]
            font-light
            text-zinc-200
            placeholder:text-zinc-600
            resize-none
            outline-none
            transition-all
            duration-300
            hover:border-white/20
            focus:border-emerald-400
            focus:ring-4
            focus:ring-emerald-500/10
            "
          />
        </div>
        {/* AI SUGGESTIONS */}
        <div
          className="
          rounded-2xl
          border
          border-emerald-500/20
          bg-emerald-500/5
          p-4
          space-y-3
          "
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <FiCpu className="text-emerald-400" />
            </div>
            <div>
              <h3 className="text-[15px] font-medium text-white">
                AI Suggestions
              </h3>
              <p className="text-[12px] text-zinc-500 font-light">
                Better prompts create better architecture.
              </p>
            </div>
          </div>
          <ul className="space-y-2 text-[13px] text-zinc-400 font-light">
            {aiTips.map((tip, index) => (
              <li
                key={index}
                className="flex items-start gap-2"
              >
                <span className="text-emerald-400 mt-[2px]">               •
                </span>
                <span>
                  {tip}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {/* GENERATE BUTTON */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="
          group
          relative
          overflow-hidden
          w-full
          h-12
          rounded-xl
          bg-emerald-500
          disabled:bg-emerald-700
          disabled:cursor-not-allowed
          text-black
          text-sm
          font-medium
          tracking-wide
          transition-all
          duration-300
          hover:bg-emerald-400
          hover:shadow-[0_0_30px_rgba(16,185,129,0.30)]
          hover:scale-[1.01]
          active:scale-[0.98]
          "
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            <FiZap />
            {isGenerating ? "Generating..." : "Generate Architecture"}
          </span>
          <div
            className="
            absolute
            inset-0
            bg-white/10
            -translate-x-full
            group-hover:translate-x-full
            transition-transform
            duration-700
            "
          />
        </button>

        {spec && (
  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
    <label className="flex items-center gap-2 text-[10px] tracking-wide text-zinc-400 font-normal">
      <FiEdit3 className="text-emerald-400" />
      Refine this plan
    </label>
    <textarea
      value={editInstruction}
      onChange={(e) => setEditInstruction(e.target.value)}
      rows={2}
      placeholder="e.g. add a garage, make the kitchen bigger"
      className="w-full rounded-xl bg-[#171C24] border border-white/10 p-3 text-[13px] font-light text-zinc-200 placeholder:text-zinc-600 resize-none outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
    />
    <button
      onClick={handleEdit}
      disabled={isEditing}
      className="w-full h-10 rounded-xl bg-emerald-500 disabled:bg-emerald-700 disabled:cursor-not-allowed text-black text-sm font-medium hover:bg-emerald-400 transition-all"
    >
      {isEditing ? "Applying..." : "Apply edit"}
    </button>
    {editMessage && (
      <p className="text-[12px] text-zinc-400 font-light">{editMessage}</p>
    )}
  </div>
)}

      </div>
    </div>
  );
};
export default LeftPanel;