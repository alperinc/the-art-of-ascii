// Local (offline) stand-in for Firebase Auth, used when AUTH_MODE=local.
// It exposes the subset of the Firebase API the app uses:
//   auth.currentUser, auth.signOut(), auth.onAuthStateChanged(cb)
//   signInWithPopup(auth, provider), onAuthStateChanged(auth, cb), provider
// The signed-in user is kept in localStorage so a reload keeps the session.
const STORAGE_KEY = "peekmarket.localAuthUser";
const listeners = new Set();

const DEFAULT_USER = {
  uid: "local-dev-user",
  displayName: "Local Developer",
  email: "dev@peekmarket.local",
};

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function emit() {
  for (const cb of listeners) cb(auth.currentUser);
}

export const auth = {
  currentUser: load(),
  onAuthStateChanged(cb) {
    listeners.add(cb);
    // Firebase calls the observer asynchronously with the current state.
    Promise.resolve().then(() => listeners.has(cb) && cb(auth.currentUser));
    return () => listeners.delete(cb);
  },
  async signOut() {
    localStorage.removeItem(STORAGE_KEY);
    auth.currentUser = null;
    emit();
  },
};

export const provider = { providerId: "local" };

export async function signInWithPopup(authInstance /* , provider */) {
  const user = { ...DEFAULT_USER };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  authInstance.currentUser = user;
  emit();
  return { user };
}

export function onAuthStateChanged(authInstance, cb) {
  return authInstance.onAuthStateChanged(cb);
}
