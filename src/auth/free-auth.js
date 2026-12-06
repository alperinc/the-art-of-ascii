// Free mode (FREE_MODE, the default): PeekMarket is non-commercial and needs no account.
// A permanent guest session stands in for sign-in, so every feature that used to require
// logging in is open to everyone. Same API subset as local-auth.js / firebase-auth.js.
export const GUEST = { uid: "guest", displayName: "Guest", email: "" };

const listeners = new Set();

export const auth = {
  currentUser: GUEST,
  onAuthStateChanged(cb) {
    listeners.add(cb);
    Promise.resolve().then(() => listeners.has(cb) && cb(auth.currentUser));
    return () => listeners.delete(cb);
  },
  async signOut() {
    // nothing to sign out of
  },
};

export const provider = { providerId: "free" };

export async function signInWithPopup() {
  return { user: GUEST };
}

export function onAuthStateChanged(authInstance, cb) {
  return authInstance.onAuthStateChanged(cb);
}
