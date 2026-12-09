import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiSettings,
  FiUser,
  FiSun,
  FiBox,
  FiShield,
  FiMail,
  FiSave,
  FiDownload,
  FiTrash2,
  FiCheckCircle,
  FiMoon,
  FiMonitor,
  FiLayers,
  FiHardDrive,
} from "react-icons/fi";

import PageShell from "../components/PageShell";
import { Toggle } from "../components/PageUI";
import { useTheme } from "../context/ThemeContext";
import { getPrefs, setPrefs } from "../utils/prefs";

import {
  getAccountSummary,
  updateProfile,
  exportAccountData,
  deleteAccount,
} from "../api/accountApi";


/* ---------------- Navigation ---------------- */

const TABS = [
  { id: "profile", label: "Profile", icon: <FiUser /> },
  { id: "appearance", label: "Appearance", icon: <FiSun /> },
  { id: "workspace", label: "Workspace", icon: <FiBox /> },
  { id: "data", label: "Data & privacy", icon: <FiShield /> },
];


/* ---------------- Reusable Section Card ---------------- */

const SectionCard = ({
  title,
  description,
  icon,
  children,
  darkMode,
  danger = false,
}) => (
  <div
    className={`w-full rounded-2xl border backdrop-blur-xl
      transition-all duration-300 overflow-hidden ${
      darkMode
        ? danger
          ? "bg-[#101311]/95 border-red-500/20"
          : "bg-[#101512]/90 border-emerald-900/40"
        : danger
          ? "bg-white border-red-200"
          : "bg-white/85 border-[#DCE3D9]"
    }`}
  >
    <div className="p-6 sm:p-8">

      <div className="flex items-start gap-4 mb-7">

        {icon && (
          <div
            className={`w-11 h-11 shrink-0 rounded-xl
              flex items-center justify-center text-lg ${
              danger
                ? "bg-red-500/10 text-red-400"
                : darkMode
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-[#E9F0E6] text-[#294B2A]"
            }`}
          >
            {icon}
          </div>
        )}

        <div className="min-w-0">
          <h2
            className={`text-lg sm:text-xl font-bold ${
              darkMode ? "text-zinc-100" : "text-[#1D3523]"
            }`}
          >
            {title}
          </h2>

          {description && (
            <p
              className={`text-sm mt-1 leading-relaxed ${
                darkMode ? "text-zinc-400" : "text-[#738074]"
              }`}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      {children}

    </div>
  </div>
);


/* ---------------- Reusable Field ---------------- */

const SettingsField = ({
  label,
  value,
  onChange,
  placeholder,
  icon,
  disabled = false,
  readOnly = false,
  hint,
  maxLength,
  darkMode,
}) => (
  <div className="w-full space-y-2">

    <label
      className={`block text-sm font-semibold ${
        darkMode ? "text-zinc-200" : "text-[#344735]"
      }`}
    >
      {label}
    </label>

    <div
      className={`flex items-center gap-3 rounded-xl border
        px-4 h-[52px] transition-all duration-200 ${
        darkMode
          ? "bg-[#191D1B] border-zinc-800 focus-within:border-emerald-500/60"
          : "bg-[#F8FAF7] border-[#E0E6DD] focus-within:border-emerald-600"
      }`}
    >
      {icon && (
        <span className={darkMode ? "text-zinc-500" : "text-zinc-400"}>
          {icon}
        </span>
      )}

      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
        className={`w-full min-w-0 bg-transparent outline-none text-sm ${
          darkMode
            ? "text-zinc-100 placeholder:text-zinc-600"
            : "text-[#263B29] placeholder:text-zinc-400"
        } ${
          disabled || readOnly ? "cursor-not-allowed opacity-65" : ""
        }`}
      />
    </div>

    {hint && (
      <p className="text-xs text-zinc-500">{hint}</p>
    )}

  </div>
);


/* ---------------- Reusable Action Button ---------------- */

const ActionButton = ({
  children,
  onClick,
  disabled = false,
  danger = false,
  fullWidth = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`min-h-[48px] px-6 py-3 rounded-xl
      flex items-center justify-center gap-2.5
      text-sm font-bold transition-all duration-200
      disabled:opacity-40 disabled:cursor-not-allowed
      active:scale-[0.98] ${
      fullWidth ? "w-full" : ""
    } ${
      danger
        ? "bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
        : "bg-emerald-500 text-[#07130D] hover:bg-emerald-400 shadow-lg shadow-emerald-500/10"
    }`}
  >
    {children}
  </button>
);


/* ---------------- Profile ---------------- */

const ProfileTab = () => {
  const { darkMode } = useTheme();

  const [account, setAccount] = useState(null);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getAccountSummary()
      .then(({ account: data }) => {
        if (cancelled) return;

        setAccount(data);
        setUsername(data.username || "");
      })
      .catch((err) => {
        if (!cancelled) setMessage(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const save = async () => {
    setSaving(true);
    setMessage("");

    try {
      const { user } = await updateProfile(username.trim());

      const stored =
        JSON.parse(localStorage.getItem("user") || "null") || {};

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...stored,
          username: user.username,
        })
      );

      setAccount((prev) => ({
        ...prev,
        username: user.username,
      }));

      setUsername(user.username);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const changed =
    account && username.trim() !== account.username;

  const provider = account?.authProvider || "local";

  const providerName =
    provider === "google"
      ? "Google"
      : provider === "apple"
        ? "Apple"
        : "Email & password";

  return (
    <SectionCard
      title="Profile"
      description="Manage your personal information and account details."
      icon={<FiUser />}
      darkMode={darkMode}
    >

      <div className="space-y-7">

        {/* Profile header */}

        <div className="flex flex-col sm:flex-row items-center
          sm:items-start gap-5 pb-7 border-b border-zinc-700/20">

          <div
            className={`w-24 h-24 shrink-0 rounded-full
              border-2 flex items-center justify-center ${
              darkMode
                ? "bg-emerald-500/10 border-emerald-500/70 text-emerald-400"
                : "bg-[#EAF1E8] border-emerald-700/60 text-[#294B2A]"
            }`}
          >
            <FiUser size={43} />
          </div>

          <div className="text-center sm:text-left pt-2">

            <h3
              className={`text-xl font-bold ${
                darkMode ? "text-white" : "text-[#1D3523]"
              }`}
            >
              {account ? account.username : "Loading profile..."}
            </h3>

            <p className="text-sm text-zinc-500 mt-1">
              {account?.email || "Your Arcanum account"}
            </p>

            <div className="mt-3 inline-flex items-center gap-2
              px-3 py-1.5 rounded-full bg-emerald-500/10
              text-emerald-400 text-xs font-semibold">

              <FiCheckCircle />
              Active account

            </div>
          </div>

        </div>


        {/* Profile fields */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <SettingsField
            label="Username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setMessage("");
            }}
            placeholder="Enter your username"
            icon={<FiUser />}
            disabled={!account}
            maxLength={30}
            darkMode={darkMode}
          />

          <SettingsField
            label="Email address"
            value={account?.email || ""}
            icon={<FiMail />}
            disabled
            readOnly
            hint="Your email address cannot be changed here."
            darkMode={darkMode}
          />

        </div>


        {/* Account provider */}

        <div className={`flex flex-col sm:flex-row
          sm:items-center justify-between gap-4
          py-5 border-y ${
          darkMode ? "border-zinc-800" : "border-gray-200"
        }`}>

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl
              bg-emerald-500/10 flex items-center
              justify-center text-emerald-500">
              <FiShield size={20} />
            </div>

            <div>
              <p className={`text-sm font-semibold ${
                darkMode ? "text-zinc-200" : "text-[#344735]"
              }`}>
                Sign-in method
              </p>

              <p className="text-xs text-zinc-500 mt-1">
                {account ? providerName : "Loading..."}
              </p>
            </div>

          </div>

          <span className="text-xs font-semibold
            text-emerald-400 bg-emerald-500/10
            rounded-full px-4 py-2 self-start sm:self-auto">
            ● Connected
          </span>

        </div>


        {/* Save */}

        <div className="space-y-3">

          <ActionButton
            onClick={save}
            disabled={
              !changed ||
              username.trim().length < 3 ||
              saving
            }
            fullWidth
          >
            <FiSave size={17} />
            {saving ? "Saving changes..." : "Save changes"}
          </ActionButton>

          {message && (
            <p className={`text-sm text-center ${
              message === "Profile updated successfully."
                ? "text-emerald-400"
                : "text-red-400"
            }`}>
              {message}
            </p>
          )}

        </div>

      </div>

    </SectionCard>
  );
};


/* ---------------- Appearance ---------------- */

const AppearanceTab = () => {
  const { darkMode, setDarkMode } = useTheme();

  return (
    <SectionCard
      title="Appearance"
      description="Personalize the visual experience of your Arcanum workspace."
      icon={<FiSun />}
      darkMode={darkMode}
    >

      <div className="space-y-6">

        <div>
          <h3 className={`font-semibold text-sm ${
            darkMode ? "text-zinc-200" : "text-[#344735]"
          }`}>
            Color theme
          </h3>

          <p className="text-xs text-zinc-500 mt-1">
            Select your preferred application appearance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Dark theme */}

          <button
            onClick={() => setDarkMode(true)}
            className={`rounded-xl p-5 border text-left
              transition-all duration-300 ${
              darkMode
                ? "border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/20"
                : "border-zinc-700 hover:border-emerald-500/50"
            }`}
          >

            <div className="h-24 rounded-lg bg-[#080A09]
              border border-zinc-800 p-3 mb-4">
              <div className="w-1/3 h-2 rounded bg-emerald-500 mb-3" />
              <div className="flex gap-2">
                <div className="w-1/3 h-12 rounded bg-zinc-800" />
                <div className="flex-1 h-12 rounded bg-zinc-900" />
              </div>
            </div>

            <div className="flex justify-between items-center">

              <div className="flex items-center gap-2">
                <FiMoon />
                <span className={`text-sm font-semibold ${
                  darkMode ? "text-emerald-400" : "text-zinc-300"
                }`}>
                  Dark mode
                </span>
              </div>

              {darkMode && (
                <FiCheckCircle className="text-emerald-400" />
              )}

            </div>
          </button>


          {/* Light theme */}

          <button
            onClick={() => setDarkMode(false)}
            className={`rounded-xl p-5 border text-left
              transition-all duration-300 ${
              !darkMode
                ? "border-emerald-600 bg-emerald-500/10 ring-1 ring-emerald-500/20"
                : "border-zinc-700 hover:border-emerald-500/50"
            }`}
          >

            <div className="h-24 rounded-lg bg-[#F4F1EA]
              border border-gray-200 p-3 mb-4">
              <div className="w-1/3 h-2 rounded bg-emerald-700 mb-3" />
              <div className="flex gap-2">
                <div className="w-1/3 h-12 rounded bg-white" />
                <div className="flex-1 h-12 rounded bg-[#E5E9E2]" />
              </div>
            </div>

            <div className="flex justify-between items-center">

              <div className="flex items-center gap-2">
                <FiSun />
                <span className={`text-sm font-semibold ${
                  !darkMode ? "text-emerald-600" : "text-zinc-300"
                }`}>
                  Light mode
                </span>
              </div>

              {!darkMode && (
                <FiCheckCircle className="text-emerald-500" />
              )}

            </div>
          </button>

        </div>

      </div>

    </SectionCard>
  );
};


/* ---------------- Workspace ---------------- */

const ROOFS = [
  ["none", "No roof"],
  ["flat", "Flat roof"],
  ["pitched", "Pitched roof"],
];

const WorkspaceTab = () => {
  const { darkMode } = useTheme();

  const [prefs, setLocal] = useState(getPrefs);

  const update = (changes) => {
    setLocal(setPrefs(changes));
  };

  return (
    <SectionCard
      title="Workspace preferences"
      description="Configure how your architectural projects are displayed."
      icon={<FiLayers />}
      darkMode={darkMode}
    >

      <div className="space-y-8">

        {/* 3D roof */}

        <div className="space-y-4">

          <div className="flex items-center gap-3">
            <FiBox className="text-emerald-500" size={20} />

            <div>
              <h3 className={`text-sm font-semibold ${
                darkMode ? "text-zinc-200" : "text-[#344735]"
              }`}>
                Default 3D roof style
              </h3>

              <p className="text-xs text-zinc-500 mt-1">
                Choose how roofs appear when opening your 3D models.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

            {ROOFS.map(([value, label]) => {
              const selected = prefs.roofMode === value;

              return (
                <button
                  key={value}
                  onClick={() => update({ roofMode: value })}
                  className={`rounded-xl border px-4 py-5
                    text-sm font-semibold transition-all ${
                    selected
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                      : darkMode
                        ? "border-zinc-800 text-zinc-400 hover:border-emerald-500/40"
                        : "border-gray-200 text-zinc-600 hover:border-emerald-500"
                  }`}
                >

                  <div className="flex flex-col items-center gap-3">

                    <FiBox size={23} />

                    {label}

                    {selected && (
                      <FiCheckCircle className="text-emerald-500" />
                    )}

                  </div>

                </button>
              );
            })}

          </div>

        </div>


        {/* Dimension preference */}

        <div className={`rounded-xl border p-5 ${
          darkMode
            ? "border-zinc-800 bg-zinc-900/40"
            : "border-gray-200 bg-gray-50"
        }`}>

          <Toggle
            checked={prefs.showDimensions}
            onChange={(value) => update({ showDimensions: value })}
            label="Show dimension lines on 2D plans"
            hint="Display measurement lines around the outside of your architectural floor plans."
          />

        </div>

      </div>

    </SectionCard>
  );
};


/* ---------------- Data & Privacy ---------------- */

const DataTab = () => {
  const { darkMode } = useTheme();

  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmText, setConfirmText] = useState("");

  const exportAll = async () => {
    setBusy(true);
    setMessage("");

    try {
      const { export: data } = await exportAccountData();

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "arcanum-export.json";

      link.click();

      URL.revokeObjectURL(url);

      setMessage(
        `Exported ${data.projects.length} project${
          data.projects.length === 1 ? "" : "s"
        }.`
      );

    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };


  const remove = async () => {
    if (confirmText !== "DELETE") return;

    if (
      !window.confirm(
        "This permanently deletes your account and all saved projects. Continue?"
      )
    ) return;

    setBusy(true);

    try {
      await deleteAccount();

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/login", { replace: true });

    } catch (err) {
      setMessage(err.message);
      setBusy(false);
    }
  };


  return (
    <div className="space-y-6">

      {/* Export data */}

      <SectionCard
        title="Export your data"
        description="Download a copy of your account information and saved architectural projects."
        icon={<FiDownload />}
        darkMode={darkMode}
      >

        <div className="flex flex-col sm:flex-row
          sm:items-center justify-between gap-5">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl
              bg-emerald-500/10 text-emerald-500
              flex items-center justify-center">
              <FiHardDrive size={21} />
            </div>

            <div>
              <p className={`text-sm font-semibold ${
                darkMode ? "text-zinc-200" : "text-[#344735]"
              }`}>
                Your project archive
              </p>

              <p className="text-xs text-zinc-500 mt-1">
                JSON format · Account and project information
              </p>
            </div>

          </div>

          <div className="sm:w-auto w-full">
            <ActionButton
              onClick={exportAll}
              disabled={busy}
            >
              <FiDownload />
              {busy ? "Preparing..." : "Download data"}
            </ActionButton>
          </div>

        </div>

      </SectionCard>


      {/* Delete account */}

      <SectionCard
        title="Delete account"
        description="Permanently remove your Arcanum account and all associated saved projects."
        icon={<FiTrash2 />}
        darkMode={darkMode}
        danger
      >

        <div className="space-y-5">

          <div className={`rounded-xl p-4 text-sm leading-relaxed ${
            darkMode
              ? "bg-red-500/5 text-zinc-400"
              : "bg-red-50 text-zinc-600"
          }`}>
            This action cannot be undone. Make sure you have exported
            any projects you want to keep before deleting your account.
          </div>

          <div className="max-w-md space-y-2">

            <label className={`text-sm font-semibold ${
              darkMode ? "text-zinc-200" : "text-[#344735]"
            }`}>
              Confirm account deletion
            </label>

            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE to continue"
              className={`w-full h-12 px-4 rounded-xl border
                outline-none text-sm transition-all ${
                darkMode
                  ? "bg-[#191D1B] border-zinc-800 text-white focus:border-red-500"
                  : "bg-[#F8FAF7] border-gray-200 text-zinc-800 focus:border-red-500"
              }`}
            />

          </div>

          <div className="max-w-md">
            <ActionButton
              danger
              fullWidth
              onClick={remove}
              disabled={confirmText !== "DELETE" || busy}
            >
              <FiTrash2 />
              {busy ? "Deleting..." : "Delete my account"}
            </ActionButton>
          </div>

          {message && (
            <p className="text-sm text-red-400">{message}</p>
          )}

        </div>

      </SectionCard>

    </div>
  );
};


/* ---------------- Main Settings Page ---------------- */

const SettingsBody = () => {
  const { darkMode } = useTheme();

  const [searchParams, setSearchParams] = useSearchParams();

  const requested = searchParams.get("tab");

  const active = TABS.some((tab) => tab.id === requested)
    ? requested
    : "profile";

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">

      {/* Navigation */}

      <div className="w-full flex justify-center">

        <div className={`w-full sm:w-auto flex flex-wrap
          justify-center gap-1.5 p-1.5 rounded-2xl
          border backdrop-blur-xl ${
          darkMode
            ? "bg-[#101512]/90 border-zinc-800"
            : "bg-white/80 border-gray-200"
        }`}>

          {TABS.map((tab) => {
            const isActive = tab.id === active;

            return (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex flex-1 sm:flex-none
                  items-center justify-center gap-2.5
                  px-4 sm:px-5 py-3 rounded-xl
                  text-xs sm:text-sm font-semibold
                  whitespace-nowrap transition-all duration-300 ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/5"
                    : darkMode
                      ? "text-zinc-400 border border-transparent hover:text-white hover:bg-zinc-800/60"
                      : "text-zinc-600 border border-transparent hover:text-emerald-700 hover:bg-emerald-50"
                }`}
              >

                <span className="text-base">
                  {tab.icon}
                </span>

                {tab.label}

              </button>
            );
          })}

        </div>

      </div>


      {/* Active tab content */}

      <div className="w-full pb-8">

        {active === "profile" && <ProfileTab />}

        {active === "appearance" && <AppearanceTab />}

        {active === "workspace" && <WorkspaceTab />}

        {active === "data" && <DataTab />}

      </div>

    </div>
  );
};


/* ---------------- Page Export ---------------- */

const Settings = () => (
  <PageShell
    title="Settings"
    subtitle="Manage your account, appearance and workspace preferences."
    icon={<FiSettings />}
  >
    <SettingsBody />
  </PageShell>
);

export default Settings;