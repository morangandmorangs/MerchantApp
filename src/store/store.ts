import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';

import { queryClient } from '@/api/query-client';

import { secureStorage } from './secure-storage';
import authReducer, { signedOut } from './slices/auth-slice';
import noticeReducer from './slices/notice-slice';

// Only the token is persisted (secure storage); the profile is re-fetched on launch. Server data lives in TanStack Query and is never persisted.
const rootReducer = combineReducers({
  auth: persistReducer({ key: 'merchant.auth', version: 1, storage: secureStorage, whitelist: ['token'] }, authReducer),
  notice: noticeReducer,
});

// Signing out (or an expired token) forgets the cached shop so the next merchant never sees it.
const signOutListener = createListenerMiddleware();
signOutListener.startListening({
  actionCreator: signedOut,
  effect: () => {
    queryClient.clear();
  },
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }).prepend(signOutListener.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
