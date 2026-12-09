import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

WebBrowser.maybeCompleteAuthSession();

const env = {
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** Google sign-in needs a Firebase project and OAuth client ids in .env; without them the button is hidden. */
export const googleConfigured = Boolean(env.web && firebaseConfig.apiKey && firebaseConfig.projectId);

/**
 * Runs Google's consent screen and trades the result for a Firebase ID token, which is what the
 * backend verifies. Resolves null if the person cancelled.
 */
export function useGoogleSignIn() {
  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    // The hook asserts an id for the running platform, so absent ones get a placeholder; the UI
    // never calls it unless googleConfigured.
    clientId: env.web ?? 'unset',
    iosClientId: env.ios ?? env.web ?? 'unset',
    androidClientId: env.android ?? env.web ?? 'unset',
  });

  async function getFirebaseIdToken(): Promise<string | null> {
    const result = await promptAsync();
    if (result.type !== 'success') return null;
    const googleIdToken = result.params.id_token;
    if (!googleIdToken) throw new Error('Google did not return a sign-in token. Try again.');

    const app = getApps()[0] ?? initializeApp(firebaseConfig);
    const credential = GoogleAuthProvider.credential(googleIdToken);
    const { user } = await signInWithCredential(getAuth(app), credential);
    return user.getIdToken();
  }

  return { ready: googleConfigured && request !== null, getFirebaseIdToken };
}
