import {
  LayoutDashboard,
  FolderKanban,
  Bot,
  Users,
  User,
  Settings,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

const WorkspaceSidebar = () => {
  const { darkMode } = useTheme();

  const menus = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Projects", icon: FolderKanban },
    { name: "AI Workspace", icon: Bot },
    { name: "Community", icon: Users },
    { name: "Profile", icon: User },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div
      className={`
      w-[260px]
      h-full
      rounded-3xl
      p-5
      border
      ${
        darkMode
          ? "bg-[#0F172A] border-[#1E293B]"
          : "bg-white border-gray-200"
      }
      `}
    >
      <h1
        className={`text-2xl font-bold ${
          darkMode ? "text-white" : "text-black"
        }`}
      >
        Arcanum AI
      </h1>

      <div className="mt-10 flex flex-col gap-3">
        {menus.map((item) => (
          <button
            key={item.name}
            className="
            flex
            items-center
            gap-3
            p-4
            rounded-xl
            hover:bg-purple-600/20
            transition
            "
          >
            <item.icon size={18} />
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default WorkspaceSidebar; 