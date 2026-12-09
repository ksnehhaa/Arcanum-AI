import { useEffect, useState } from "react";
import { FiInfo } from "react-icons/fi";
import PageShell from "../components/PageShell";
import { Card, Row, Note, Button } from "../components/PageUI";
import { useTheme } from "../context/ThemeContext";
import { getAccountSummary, getSystemStatus } from "../api/accountApi";
import { APP_VERSION, LAST_UPDATED, CHANGELOG, CREDITS } from "../utils/appInfo";

const Dot = ({ ok }) => (
  <span className={`inline-block w-2 h-2 rounded-full mr-2 ${ok ? "bg-emerald-400" : "bg-red-400"}`} />
);

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "...";

const InfoBody = () => {
  const { darkMode } = useTheme();
  const strong = darkMode ? "text-zinc-100" : "text-[#1D3523]";

  const [account, setAccount] = useState(null);
  const [status, setStatus] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [checking, setChecking] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    setStatusError("");
    try {
      setStatus(await getSystemStatus());
    } catch {
      setStatus(null);
      setStatusError("The server can't be reached right now.");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();
    getAccountSummary()
      .then(({ account: data }) => setAccount(data))
      .catch(() => {});
  }, []);

  return (
    <>
      <Card title="About Arcanum">
        <div className="space-y-4">
          <Note>
            Arcanum turns a written description of a building into a floor plan. A language model reads what you
            wrote and works out which rooms you want. Then a geometry engine does the actual design: it places the
            rooms next to each other sensibly, builds shared walls, and adds doors and windows so every room can be
            reached from the entrance.
          </Note>
          <Row label="Version">{APP_VERSION}</Row>
          <Row label="Last updated">{LAST_UPDATED}</Row>
        </div>
      </Card>

      <Card title="Your account">
        <Row label="Member since">{formatDate(account?.memberSince)}</Row>
        <Row label="Signed in with">{account ? account.authProvider : "..."}</Row>
        <Row label="Saved projects">{account ? account.projectCount : "..."}</Row>
      </Card>

      <Card title="System status" description="Whether the parts Arcanum depends on are working.">
        {statusError && <Note>{statusError}</Note>}
        {status && (
          <>
            <Row label="Server">
              <Dot ok /> Running
            </Row>
            <Row label="Database">
              <Dot ok={status.database === "connected"} />
              {status.database === "connected" ? "Connected" : "Not connected"}
            </Row>
            <Row label="AI reader">
              <Dot ok={status.ai.status === "online" && status.ai.modelInstalled} />
              {status.ai.status !== "online"
                ? "Offline"
                : status.ai.modelInstalled
                ? `Online (${status.ai.model})`
                : `Online, but ${status.ai.model} isn't installed`}
            </Row>
            {!(status.ai.status === "online" && status.ai.modelInstalled) && (
              <div className="mt-3">
                <Note>
                  The AI reader isn't available, so Arcanum is using its basic reader. That still works for clear
                  prompts such as "3 bedroom house with a garage", but it understands less phrasing.
                </Note>
              </div>
            )}
          </>
        )}
        <div className="mt-4">
          <Button variant="ghost" onClick={checkStatus} disabled={checking}>
            {checking ? "Checking..." : "Check again"}
          </Button>
        </div>
      </Card>

      <Card title="What's new">
        <div className="space-y-6">
          {CHANGELOG.map((release) => (
            <div key={release.version}>
              <p className={`text-[13px] font-bold ${strong}`}>
                {release.version} <span className="font-normal opacity-60">· {release.date}</span>
              </p>
              <ul className="mt-2 space-y-1.5 list-disc pl-5">
                {release.items.map((item) => (
                  <li key={item}>
                    <Note>{item}</Note>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Credits" description="Arcanum is built on the work of these projects. Each one has its own license.">
        {CREDITS.map(([name, role]) => (
          <Row key={name} label={name}>
            {role}
          </Row>
        ))}
      </Card>
    </>
  );
};

const Info = () => (
  <PageShell title="Info" subtitle="About Arcanum, your account and system status." icon={<FiInfo />}>
    <InfoBody />
  </PageShell>
);

export default Info;