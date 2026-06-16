// ModelViewer.jsx

import { CubeIcon } from "@heroicons/react/24/outline";

const ModelViewer = () => {
  return (
    <div
      className="
      h-full
      bg-[#171C18]
      rounded-3xl
      border
      border-[#223B1F]
      flex
      items-center
      justify-center
      "
    >
      <div className="text-center">

        <CubeIcon className="h-16 w-16 text-[#7FFF00]" />

        <h2 className="text-white mt-4">
          No Design Generated Yet
        </h2>

      </div>
    </div>
  );
};

export default ModelViewer;