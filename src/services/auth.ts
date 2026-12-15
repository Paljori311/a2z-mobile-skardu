import {
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  getIdTokenResult,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from './firebase';

/**
 * Observe sign-in state and verify the server-issued Firebase custom claim.
 * Email/password authentication alone never grants dashboard access.
 */
export function observeAuthState(
  callback: (user: User | null, isAdminAuthorized: boolean) => void,
) {
  return onIdTokenChanged(auth, async (user) => {
    if (!user) {
      callback(null, false);
      return;
    }

    try {
      const token = await getIdTokenResult(user);
      callback(user, token.claims.admin === true);
    } catch (error) {
      console.error('Unable to verify administrator token claims:', error);
      callback(user, false);
    }
  });
}

/** Sign in with Firebase Authentication; the custom claim is checked separately. */
export function signInAdmin(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

/** End the current Firebase Authentication session. */
export function signOutAdmin() {
  return signOut(auth);
}

/** Update the password for the currently signed-in Firebase account. */
export function changeAdminPassword(user: User, newPassword: string) {
  return updatePassword(user, newPassword);
}
