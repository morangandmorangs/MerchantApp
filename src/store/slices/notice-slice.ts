import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { signedOut } from './auth-slice';

/** The app's error banner. A failed action sets it; the next successful sync (or sign-out) clears it. */
const noticeSlice = createSlice({
  name: 'notice',
  initialState: { error: null as string | null },
  reducers: {
    reportError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, (state) => {
      state.error = null;
    });
  },
});

export const { reportError, clearError } = noticeSlice.actions;
export const selectNoticeError = (state: { notice: { error: string | null } }) => state.notice.error;
export default noticeSlice.reducer;
