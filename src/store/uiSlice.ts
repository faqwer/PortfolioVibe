import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ColorMode = 'light' | 'dark';
/** 상단 탭: 이력서 / 제작 과정 */
export type View = 'resume' | 'build';

export const STORAGE_KEY = 'colorMode';

function initialMode(): ColorMode {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** URL 해시 ↔ 탭. `#build`면 제작 과정, 그 외는 이력서 */
export const viewFromHash = (hash: string): View => (hash === '#build' ? 'build' : 'resume');
export const hashForView = (view: View) => (view === 'build' ? '#build' : '');

const uiSlice = createSlice({
  name: 'ui',
  initialState: { colorMode: initialMode(), view: viewFromHash(window.location.hash) },
  reducers: {
    toggleColorMode(state) {
      state.colorMode = state.colorMode === 'light' ? 'dark' : 'light';
    },
    setView(state, action: PayloadAction<View>) {
      state.view = action.payload;
    },
  },
});

export const { toggleColorMode, setView } = uiSlice.actions;
export default uiSlice.reducer;
