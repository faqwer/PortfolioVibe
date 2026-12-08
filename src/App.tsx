import { useEffect, useMemo } from 'react';
import { Alert, CircularProgress, Container, CssBaseline, Stack } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { useAppSelector } from './store';
import { useGetResumeQuery } from './store/resumeApi';
import { STORAGE_KEY } from './store/uiSlice';
import { buildTheme } from './theme';
import Header from './components/Header';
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
  const mode = useAppSelector((s) => s.ui.colorMode);
  const theme = useMemo(() => buildTheme(mode), [mode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md">
        <Resume />
      </Container>
    </ThemeProvider>
  );
}
