import { createTheme } from '@mui/material/styles';
import type { ColorMode } from './store/uiSlice';

export function buildTheme(mode: ColorMode) {
  return createTheme({
    palette: {
      mode,
      primary: { main: mode === 'light' ? '#2f5d8a' : '#8db8e3' },
      background:
        mode === 'light'
          ? { default: '#f6f5f2', paper: '#ffffff' }
          : { default: '#121417', paper: '#1a1d21' },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: '"Pretendard", "Noto Sans KR", system-ui, -apple-system, sans-serif',
      h1: { fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.02em' },
    },
    components: {
      // 한글은 어절 단위로 줄바꿈해 가독성을 높이고, 긴 URL·영문은 넘치지 않게 끊는다
      MuiCssBaseline: { styleOverrides: { body: { wordBreak: 'keep-all', overflowWrap: 'break-word' } } },
      MuiPaper: { defaultProps: { variant: 'outlined' } },
    },
  });
}
