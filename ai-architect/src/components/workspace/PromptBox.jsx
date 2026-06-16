// PromptBox.jsx

const PromptBox = () => {
  return (
    <div className="mt-6">

      <h3 className="text-white font-semibold mb-3">
        Prompt For AI
      </h3>

      <textarea
        rows={6}
        placeholder="Describe your idea..."
        className="
        w-full
        bg-[#171C18]
        border
        border-[#223B1F]
        rounded-xl
        p-4
        text-white
        "
      />

      <button
        className="
        mt-4
        bg-[#7FFF00]
        text-black
        px-6
        py-3
        rounded-xl
        font-semibold
        "
      >
        Generate Design
      </button>

    </div>
  );
};

export default PromptBox;