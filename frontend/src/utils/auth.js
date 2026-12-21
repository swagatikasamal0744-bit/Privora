const USER_KEY = "privora_user";
const SETTINGS_KEY = "privora-settings";

function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage not available, ignore
  }
}

export function saveUser(user) {
  writeJSON(USER_KEY, user);

  const settings = readJSON(SETTINGS_KEY) || {};
  writeJSON(SETTINGS_KEY, { ...settings, name: user.name, email: user.email });
}

export function getUser() {
  const user = readJSON(USER_KEY);
  if (!user) return null;

  const settings = readJSON(SETTINGS_KEY);
  const sameEmail =
    settings &&
    settings.email &&
    user.email &&
    settings.email.toLowerCase() === user.email.toLowerCase();

  if (sameEmail && settings.name) return { ...user, name: settings.name };
  return user;
}

export function clearUser() {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

export function nameFromEmail(email) {
  const base = email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .trim();
  return base
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
