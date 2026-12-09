// Small user preferences, kept in this browser.
const KEY = "arcanum-prefs";
const DEFAULTS = { roofMode: "flat", showDimensions: true };

export const getPrefs = () => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { ...DEFAULTS };
  }
};

export const setPrefs = (changes) => {
  const next = { ...getPrefs(), ...changes };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
};