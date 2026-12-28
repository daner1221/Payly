const PROFILE_EVENT = "payly:profile-updated";
const STORAGE_KEY = "payly_profile_cache";

export function broadcastProfileUpdate(user) {
  if (typeof window === "undefined" || !user) return;

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }

  window.dispatchEvent(new CustomEvent(PROFILE_EVENT, { detail: user }));
}

export function getCachedProfile() {
  if (typeof window === "undefined") return null;

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function subscribeProfileUpdate(callback) {
  if (typeof window === "undefined") return () => {};

  const handler = (event) => {
    if (event?.detail) callback(event.detail);
  };

  window.addEventListener(PROFILE_EVENT, handler);
  return () => window.removeEventListener(PROFILE_EVENT, handler);
}
