// Auth entry point used by every component. "#auth" is an alias set in quasar.config.js:
//   AUTH_MODE=local    -> src/auth/local-auth.js   (default, no network, fixed dev user)
//   AUTH_MODE=firebase -> src/auth/firebase-auth.js (Google sign-in via Firebase)
export { auth, provider, signInWithPopup, onAuthStateChanged } from "#auth";
