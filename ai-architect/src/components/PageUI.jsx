import { useTheme } from "../context/ThemeContext";

const useColors = () => {
  const { darkMode } = useTheme();
  return {
    darkMode,
    strong: darkMode ? "text-zinc-100" : "text-[#1D3523]",
    muted: darkMode ? "text-zinc-400" : "text-[#556356]",
    line: darkMode ? "border-[#1E2A22]" : "border-[#EFECE6]",
  };
};

export const Card = ({ title, description, children }) => {
  const { darkMode, strong, muted } = useColors();
  return (
    <section
      className={`rounded-2xl border p-6 backdrop-blur-sm ${
        darkMode ? "bg-[#131815]/80 border-[#1E2A22]" : "bg-white/80 border-[#DDD7CD]"
      }`}
    >
      {title && <h2 className={`text-base font-bold ${strong}`}>{title}</h2>}
      {description && <p className={`mt-1 text-[13px] ${muted}`}>{description}</p>}
      <div className={title || description ? "mt-5" : ""}>{children}</div>
    </section>
  );
};

export const Row = ({ label, children }) => {
  const { strong, muted, line } = useColors();
  return (
    <div className={`flex items-center justify-between gap-4 py-3 border-b last:border-b-0 text-[13px] ${line}`}>
      <span className={muted}>{label}</span>
      <span className={`font-medium text-right ${strong}`}>{children}</span>
    </div>
  );
};

export const Note = ({ children }) => {
  const { muted } = useColors();
  return <p className={`text-[13px] leading-relaxed ${muted}`}>{children}</p>;
};

export const Field = ({ label, hint, ...inputProps }) => {
  const { darkMode, muted } = useColors();
  return (
    <label className="block">
      <span className={`block text-[11px] font-bold tracking-wide mb-1.5 ${muted}`}>{label}</span>
      <input
        {...inputProps}
        className={`w-full h-11 rounded-xl px-3.5 text-[13px] outline-none border transition-all disabled:opacity-60 ${
          darkMode
            ? "bg-[#171C24] border-white/10 text-zinc-200 focus:border-emerald-400"
            : "bg-white border-[#DDD7CD] text-[#1D3523] focus:border-[#223B1F]"
        }`}
      />
      {hint && <span className={`block mt-1.5 text-[12px] ${muted}`}>{hint}</span>}
    </label>
  );
};

export const Button = ({ variant = "primary", className = "", ...props }) => {
  const { darkMode } = useColors();
  const styles = {
    primary: "bg-emerald-500 text-zinc-950 hover:bg-emerald-400",
    ghost: darkMode
      ? "border border-white/10 text-zinc-300 hover:bg-white/5"
      : "border border-[#DDD7CD] text-[#1D3523] hover:bg-black/5",
    danger: "bg-red-500/90 text-white hover:bg-red-500",
  };
  return (
    <button
      {...props}
      className={`h-10 px-5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    />
  );
};

export const Toggle = ({ checked, onChange, label, hint }) => {
  const { darkMode, strong, muted } = useColors();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-6 w-full text-left cursor-pointer"
    >
      <span>
        <span className={`block text-[13px] font-semibold ${strong}`}>{label}</span>
        {hint && <span className={`block text-[12px] mt-0.5 ${muted}`}>{hint}</span>}
      </span>
      <span
        className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${
          checked ? "bg-emerald-500" : darkMode ? "bg-zinc-700" : "bg-[#CFC9BD]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
};