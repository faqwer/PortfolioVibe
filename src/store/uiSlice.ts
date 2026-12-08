import { createSlice } from '@reduxjs/toolkit';

export type ColorMode = 'light' | 'dark';

export const STORAGE_KEY = 'colorMode';

function initialMode(): ColorMode {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: { colorMode: initialMode() },
  reducers: {
    toggleColorMode(state) {
      state.colorMode = state.colorMode === 'light' ? 'dark' : 'light';
    },
  },
});

export const { toggleColorMode } = uiSlice.actions;
export default uiSlice.reducer;
