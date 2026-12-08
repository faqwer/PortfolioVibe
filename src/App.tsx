import { useEffect, useMemo } from 'react';
import { Alert, CircularProgress, Container, CssBaseline, Stack } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { useAppDispatch, useAppSelector } from './store';
import { useGetResumeQuery } from './store/resumeApi';
import { STORAGE_KEY, hashForView, setView, viewFromHash } from './store/uiSlice';
import { buildTheme } from './theme';
import Header from './components/Header';
import TopBar from './components/TopBar';
import BuildInfo from './components/BuildInfo';
import {
  CompetenciesSection,
  EducationSection,
  ExperienceSection,
  ProjectsSection,
  SkillsSection,
} from './components/ResumeSections';

function Resume() {
  const { data, isLoading, error } = useGetResumeQuery();

  if (isLoading) {
    return (
      <Stack sx={{ alignItems: 'center', py: 12 }}>
        <CircularProgress />
      </Stack>
    );
  }
  if (error || !data) {
    return (
      <Alert severity="error" sx={{ mt: 6 }}>
        이력서 데이터를 불러오지 못했습니다. Rust 서버(<code>cargo run</code>)가 실행 중인지 확인하세요.
      </Alert>
    );
  }

  return (
    <>
      <Header basics={data.basics} />
      <Stack spacing={2.5} sx={{ pb: 8 }}>
        {data.education.length > 0 && <EducationSection education={data.education} />}
        {data.competencies.length > 0 && <CompetenciesSection competencies={data.competencies} />}
        {data.skills.length > 0 && <SkillsSection skills={data.skills} />}
        {data.experience.length > 0 && <ExperienceSection experience={data.experience} />}
        {data.projects.length > 0 && <ProjectsSection projects={data.projects} />}
      </Stack>
    </>
  );
}

export default function App() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.ui.colorMode);
  const view = useAppSelector((s) => s.ui.view);
  const theme = useMemo(() => buildTheme(mode), [mode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  // 탭 → URL 해시 (뒤로 가기로 이전 탭에 돌아갈 수 있게 기록을 남긴다)
  useEffect(() => {
    const hash = hashForView(view);
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash || window.location.pathname + window.location.search);
      window.scrollTo({ top: 0 });
    }
  }, [view]);

  // URL 해시 → 탭 (뒤로/앞으로 가기, 직접 입력)
  useEffect(() => {
    const sync = () => dispatch(setView(viewFromHash(window.location.hash)));
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md">
        <TopBar />
        {view === 'build' ? <BuildInfo /> : <Resume />}
      </Container>
    </ThemeProvider>
  );
}
