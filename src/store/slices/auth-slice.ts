import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Profile = {
  name: string;
  email: string;
  /** pending-documents | under-review | approved | rejected | suspended */
  profileStatus: string;
  /** Only an approved, active profile may trade; every other state is "on hold". */
  canOperate: boolean;
  reviewNote?: string;
  /** What the shop sells: vegetable-vendor, restaurant, and so on. */
  businessTypes?: string[];
};

export type AuthState = {
  /** The only persisted field. */
  token: string | null;
  profile: Profile | null;
  /** `loading` until the stored token has been checked against the server. */
  status: 'loading' | 'signedOut' | 'signedIn';
};

const initialState: AuthState = { token: null, profile: null, status: 'loading' };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<{ token: string; profile: Profile }>) {
      state.token = action.payload.token;
      state.profile = action.payload.profile;
      state.status = 'signedIn';
    },
    profileLoaded(state, action: PayloadAction<Profile>) {
      state.profile = action.payload;
      state.status = 'signedIn';
    },
    /** Startup check failed without the token being rejected (e.g. offline): keep the token, show sign-in. */
    restoreFailed(state) {
      state.profile = null;
      state.status = 'signedOut';
    },
    /** Explicit sign-out, or the server rejected the token. */
    signedOut(state) {
      state.token = null;
      state.profile = null;
      state.status = 'signedOut';
    },
  },
});

export const { signedIn, profileLoaded, restoreFailed, signedOut } = authSlice.actions;

type WithAuth = { auth: AuthState };

export const selectToken = (state: WithAuth) => state.auth.token;
export const selectAuth = (state: WithAuth) => state.auth;

export default authSlice.reducer;
