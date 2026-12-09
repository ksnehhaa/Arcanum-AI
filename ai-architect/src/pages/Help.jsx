import { useState } from "react";
import { FiHelpCircle } from "react-icons/fi";
import PageShell from "../components/PageShell";
import { Card, Note, Button } from "../components/PageUI";
import { useTheme } from "../context/ThemeContext";
import { REPO_URL } from "../utils/appInfo";

const STEPS = [
  ["Describe the building", "In the workspace, write what you want: how many bedrooms, extra rooms, and what to leave out."],
  ["Generate", "Press Generate Architecture. You get a 2D plan, and a 3D view you can rotate."],
  ["Refine and save", "Use the Refine box to change the plan, then press Save so it appears on your dashboard."],
];

const NEW_PROMPTS = [
  "3 bedroom house with a home office and a garage, no swimming pool",
  "Cozy 2 bedroom home with a study and a laundry room",
  "Modern 3 bedroom house with a garden and a balcony (set Floors to 2)",
];

const EDIT_PROMPTS = ["add a laundry room", "make the kitchen bigger", "remove the garage", "add a bedroom"];

const TROUBLESHOOTING = [
  ["It says generation failed", "The server isn't reachable. If you run Arcanum yourself, check that the backend is running."],
  ["It says no token or an invalid token", "Your login expired. Log out and sign in again."],
  [
    "The plan ignored part of my description",
    "Check Info > System status. If the AI reader is offline, Arcanum falls back to a basic reader. Write clear, plain requests with numbers, like \"3 bedrooms\".",
  ],
  [
    "My edit did nothing",
    "Say what to do and to which room: \"add a garage\", \"remove the gym\", \"make the kitchen bigger\". Staircases are added automatically when you have more than one floor.",
  ],
  ["My project isn't on the dashboard", "Press Save in the workspace header. Generate a plan first, because Save is disabled until there is one."],
];

const PromptList = ({ prompts }) => {
  const { darkMode } = useTheme();
  const [copied, setCopied] = useState("");

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* clipboard unavailable: ignore */
    }
  };

  return (
    <div className="space-y-2">
      {prompts.map((text) => (
        <div
          key={text}
          className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-[13px] ${
            darkMode ? "border-[#1E2A22] text-zinc-200" : "border-[#EFECE6] text-[#1D3523]"
          }`}
        >
          <span>{text}</span>
          <Button variant="ghost" className="shrink-0 !h-8 !px-3" onClick={() => copy(text)}>
            {copied === text ? "Copied" : "Copy"}
          </Button>
        </div>
      ))}
    </div>
  );
};

const HelpBody = () => {
  const { darkMode } = useTheme();
  const strong = darkMode ? "text-zinc-100" : "text-[#1D3523]";

  return (
    <>
      <Card title="Getting started">
        <ol className="space-y-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="w-7 h-7 shrink-0 rounded-full bg-emerald-500/15 text-emerald-400 text-[12px] font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <div>
                <p className={`text-[13px] font-semibold ${strong}`}>{title}</p>
                <Note>{text}</Note>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card title="Prompts that work well" description="Copy one into the workspace.">
        <PromptList prompts={NEW_PROMPTS} />
      </Card>

      <Card title="Ways to refine a plan" description="Type these in the Refine box after generating.">
        <PromptList prompts={EDIT_PROMPTS} />
        <div className="mt-5">
          <Note>
            What it can't do yet: draw hallways, move individual walls by hand, or use exact room sizes. Room sizes
            come from sensible presets and grow with your land size.
          </Note>
        </div>
      </Card>

      <Card title="Troubleshooting">
        <div className="space-y-2">
          {TROUBLESHOOTING.map(([question, answer]) => (
            <details
              key={question}
              className={`rounded-xl border px-4 py-3 ${darkMode ? "border-[#1E2A22]" : "border-[#EFECE6]"}`}
            >
              <summary className={`cursor-pointer text-[13px] font-semibold ${strong}`}>{question}</summary>
              <div className="mt-2">
                <Note>{answer}</Note>
              </div>
            </details>
          ))}
        </div>
      </Card>

      <Card title="Report a bug" description="Found something wrong or have an idea? Tell us.">
        {REPO_URL ? (
          <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">
            <Button>Open an issue on GitHub</Button>
          </a>
        ) : (
          <Note>Set REPO_URL in src/utils/appInfo.js to show a link to your GitHub issues page here.</Note>
        )}
      </Card>
    </>
  );
};

const Help = () => (
  <PageShell title="Help" subtitle="Get started and fix common problems." icon={<FiHelpCircle />}>
    <HelpBody />
  </PageShell>
);

export default Help;