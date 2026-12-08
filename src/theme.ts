import { alpha, createTheme } from '@mui/material/styles';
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
      MuiCssBaseline: {
        styleOverrides: (theme) => {
          // 스크롤바: 트랙은 투명, 막대는 글자색을 옅게 써서 라이트·다크 모두 어울리게
          const thumb = alpha(theme.palette.text.primary, 0.28);
          const thumbHover = alpha(theme.palette.text.primary, 0.4);
          return {
            // 한글은 어절 단위로 줄바꿈해 가독성을 높이고, 긴 URL·영문은 넘치지 않게 끊는다
            body: { wordBreak: 'keep-all', overflowWrap: 'break-word' },
            // Chrome·Edge·Safari: ::-webkit-scrollbar로 그려야 양 끝 화살표를 숨길 수 있다
            // (표준 scrollbar-width/color를 함께 쓰면 Chrome이 이 스타일을 무시하고 화살표가 남는다)
            '*::-webkit-scrollbar': { width: 8, height: 8 },
            '*::-webkit-scrollbar-button': { display: 'none', width: 0, height: 0 },
            '*::-webkit-scrollbar-track': { background: 'transparent' },
            '*::-webkit-scrollbar-thumb': {
              backgroundColor: thumb,
              borderRadius: 999,
              border: '2px solid transparent',
              backgroundClip: 'content-box',
            },
            '*::-webkit-scrollbar-thumb:hover': { backgroundColor: thumbHover },
            // ::-webkit-scrollbar를 모르는 브라우저(Firefox)는 표준 속성으로. 얇은 막대에는 화살표가 없다
            '@supports not selector(::-webkit-scrollbar)': {
              '*': { scrollbarWidth: 'thin', scrollbarColor: `${thumb} transparent` },
            },
          };
        },
      },
      MuiPaper: { defaultProps: { variant: 'outlined' } },
    },
  });
}
