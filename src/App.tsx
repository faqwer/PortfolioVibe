import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, Container, CssBaseline, Stack, useMediaQuery } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { useAppDispatch, useAppSelector } from './store';
import { useGetResumeQuery } from './store/resumeApi';
import { STORAGE_KEY, hashForView, setView, viewFromHash } from './store/uiSlice';
import { buildTheme } from './theme';
import Header, { ProfileCard, Summary } from './components/Header';
import { DenseContext } from './components/density';
import TopBar from './components/TopBar';
import BuildInfo from './components/BuildInfo';
import {
  CompetenciesSection,
  EducationSection,
  ExperienceSection,
  ProjectsSection,
  SkillsSection,
} from './components/ResumeSections';

/** 넓은 화면 사이드바 폭 */
const SIDEBAR_WIDTH = 300;
/** 상단 탭 바(48px) 아래 여백을 포함한 고정 위치 */
const STICKY_TOP = 64;

/**
 * 사이드바 sticky 기준 위치.
 * 화면보다 짧으면 위에 붙고, 길면 아래 끝이 화면 바닥에 닿을 때 멈춘다 (안쪽 스크롤 없이 끝까지 보이게).
 */
function useStickyTop() {
  // 데이터 로딩 뒤에 사이드바가 생기므로 callback ref로 요소가 붙는 시점에 측정을 시작한다
  const [el, ref] = useState<HTMLElement | null>(null);
  const [top, setTop] = useState(STICKY_TOP);
  useEffect(() => {
    if (!el) return;
    const update = () => setTop(Math.min(STICKY_TOP, window.innerHeight - el.offsetHeight - 16));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [el]);
  return { ref, top };
}

function Resume() {
  const { data, isLoading, error } = useGetResumeQuery();
  // 900px 이상이면 2단
  const wide = useMediaQuery((t) => t.breakpoints.up('md'), { noSsr: true });
  const sticky = useStickyTop();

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

  const sideSections = (
    <>
      {data.education.length > 0 && <EducationSection education={data.education} />}
      {data.competencies.length > 0 && <CompetenciesSection competencies={data.competencies} />}
      {data.skills.length > 0 && <SkillsSection skills={data.skills} />}
    </>
  );
  const mainSections = (
    <>
      {data.experience.length > 0 && <ExperienceSection experience={data.experience} />}
      {data.projects.length > 0 && <ProjectsSection projects={data.projects} />}
    </>
  );

  // 좁은 화면: 한 줄로 (헤더 → Education → Competencies → Skills → Experience)
  if (!wide) {
    return (
      <>
        <Header basics={data.basics} />
        <Stack spacing={2.5} sx={{ pb: 8 }}>
          {sideSections}
          {mainSections}
        </Stack>
      </>
    );
  }

  // 넓은 화면: 왼쪽 고정 사이드바(프로필·학력·역량·기술) | 오른쪽 본문(자기소개·경력)
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: `${SIDEBAR_WIDTH}px minmax(0, 1fr)`, gap: 3, pb: 8, alignItems: 'start' }}>
      <Box component="aside" ref={sticky.ref} sx={{ position: 'sticky', top: sticky.top }}>
        <DenseContext.Provider value>
          <Stack spacing={2}>
            <ProfileCard basics={data.basics} />
            {sideSections}
          </Stack>
        </DenseContext.Provider>
      </Box>
      <Stack spacing={2.5} sx={{ minWidth: 0 }}>
        <Box sx={{ pt: 1 }}>
          <Summary text={data.basics.summary} />
        </Box>
        {mainSections}
      </Stack>
    </Box>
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
      {/* 이력서 2단은 넓게, 제작 과정·좁은 화면은 기존 폭 */}
      <Container maxWidth={view === 'resume' ? 'lg' : 'md'}>
        <TopBar />
        {view === 'build' ? <BuildInfo /> : <Resume />}
      </Container>
    </ThemeProvider>
  );
}
