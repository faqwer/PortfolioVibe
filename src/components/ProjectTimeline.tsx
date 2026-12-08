import { type KeyboardEvent, type ReactNode, useId, useMemo, useRef, useState } from 'react';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import { alpha, keyframes } from '@mui/material/styles';
import TouchAppOutlined from '@mui/icons-material/TouchAppOutlined';
import type { Project } from '../types/resume';
import ProjectEntry from './ProjectEntry';
import { period } from '../utils/date';

/** 프로젝트명 칸의 클릭 유도 깜박임 */
const blink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

/** 'YYYY-MM' → 0부터 세는 월 인덱스 */
const toMonth = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

const nowYm = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/** 넓은 화면: 이름 열 | 타임라인 열. 좁은 화면(compact)은 이름 위, 막대 아래로 쌓는다. */
const GRID_COLUMNS = '250px 1fr';

/** 처음에 보여 줄 최근 프로젝트 수 (나머지는 "전체 보기"로 펼친다) */
const INITIAL_ROWS = 10;

interface Props {
  /** 최신순으로 정렬된 프로젝트 (첫 항목이 기본 선택) */
  projects: Project[];
}

/**
 * 프로젝트 기간을 연도 축 위의 막대로 보여 주는 타임라인 표.
 * 행을 누르면 해당 프로젝트의 상세가 나온다 (넓은 화면은 표 아래, 좁은 화면은 그 행 바로 아래).
 */
export default function ProjectTimeline({ projects }: Props) {
  const dated = useMemo(() => projects.filter((p) => p.start), [projects]);
  const [selected, setSelected] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const detailId = useId();
  // 600px 미만: 가로 스크롤 없이 세로로 쌓는 배치
  const compact = useMediaQuery((t) => t.breakpoints.down('sm'), { noSsr: true });

  const range = useMemo(() => {
    const now = nowYm();
    if (dated.length === 0) return { from: 0, total: 12, years: [] as number[], now };
    const startYear = Math.min(...dated.map((p) => Number(p.start!.slice(0, 4))));
    const endYear = Math.max(...dated.map((p) => Number((p.end ?? now).slice(0, 4))));
    const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);
    return { from: startYear * 12, total: years.length * 12, years, now };
  }, [dated]);

  if (dated.length === 0) return null;

  const hiddenCount = dated.length - INITIAL_ROWS;
  const toggleAll = () => {
    // 접을 때 선택한 행이 숨겨지면 최신 프로젝트로 되돌린다
    if (showAll && selected >= INITIAL_ROWS) setSelected(0);
    setShowAll((v) => !v);
  };

  // 접힌 상태(-1)에서 넓은 화면으로 바뀌면 최신 프로젝트를 보여 준다
  const active = selected < 0 && !compact ? 0 : selected;

  const select = (i: number) => {
    setInteracted(true);
    // 좁은 화면에서 펼쳐진 행을 다시 누르면 접는다 (긴 상세가 목록을 가리지 않게)
    if (compact && i === selected) {
      setSelected(-1);
      return;
    }
    setSelected(i);
    // 모바일에서 상세가 화면 밖에 있으면 보이도록
    // 좁은 화면은 선택한 행(이름 + 펼친 상세)을 위에 맞춘다
    requestAnimationFrame(() => {
      const target = compact ? detailRef.current?.parentElement : detailRef.current;
      target?.scrollIntoView({ behavior: 'smooth', block: compact ? 'start' : 'nearest' });
    });
  };

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(i);
    }
  };

  const yearCols = range.years.length;
  // 연도 경계 세로선
  const gridLines = (color: string) => ({
    backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px)`,
    backgroundSize: `calc(100% / ${yearCols}) 100%`,
  });

  const detail: ReactNode = (
    <Box
      ref={detailRef}
      id={detailId}
      aria-live="polite"
      sx={
        compact
          ? {
              p: 2,
              borderTop: 1,
              borderColor: 'divider',
            }
          : { mt: 2, p: 3, border: 1, borderColor: 'primary.main', borderRadius: 1, scrollMarginTop: 64 }
      }
    >
      <ProjectEntry project={dated[active] ?? dated[0]} />
    </Box>
  );

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TouchAppOutlined sx={{ fontSize: 18 }} />
        {compact
          ? '프로젝트를 누르면 바로 아래에 상세 정보가 펼쳐집니다. 다시 누르면 접힙니다.'
          : '프로젝트를 누르면 아래에 상세 정보가 표시됩니다.'}
      </Typography>

      <Box
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          // 스크롤 영역 안에서 고정 열 배경이 비치지 않도록
          bgcolor: 'background.paper',
          overflow: 'hidden',
        }}
      >
        <Box role="group" aria-label="프로젝트 타임라인">
          {/* 연도 헤더. 좁은 화면은 '18처럼 두 자리로 */}
          <Box
            aria-hidden
            sx={{
              display: 'grid',
              gridTemplateColumns: compact ? '1fr' : GRID_COLUMNS,
              borderBottom: 1,
              borderColor: 'divider',
              px: compact ? 1.5 : 0,
            }}
          >
            {!compact && (
              <Box sx={{ borderRight: 1, borderColor: 'divider', px: 1.5, py: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  프로젝트
                </Typography>
              </Box>
            )}
            <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${yearCols}, 1fr)` }}>
              {range.years.map((y) => (
                <Typography
                  key={y}
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    py: 1,
                    textAlign: 'center',
                    fontVariantNumeric: 'tabular-nums',
                    borderLeft: 1,
                    borderColor: 'divider',
                    fontSize: compact ? '0.7rem' : undefined,
                  }}
                >
                  {compact ? `'${String(y).slice(2)}` : y}
                </Typography>
              ))}
            </Box>
          </Box>

          {/* 프로젝트 행 */}
          {(showAll ? dated : dated.slice(0, INITIAL_ROWS)).map((p, i) => {
            const start = toMonth(p.start!);
            const end = toMonth(p.end ?? range.now);
            const left = ((start - range.from) / range.total) * 100;
            const width = (Math.max(end - start + 1, 1) / range.total) * 100;
            const isSelected = i === active;

            return (
              <Box
                key={`${p.name}-${p.start}`}
                // 상단 고정 탭 바(48px)에 가리지 않게
                sx={{ borderTop: i > 0 ? 1 : 0, borderColor: 'divider', scrollMarginTop: 56 }}
              >
                <Box
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-expanded={compact ? isSelected : undefined}
                  aria-controls={detailId}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  title={`${p.name} (${period(p.start!, p.end)})`}
                  aria-label={`${p.name}, ${period(p.start!, p.end)}`}
                  sx={(t) => ({
                    display: 'grid',
                    gridTemplateColumns: compact ? '1fr' : GRID_COLUMNS,
                    cursor: 'pointer',
                    px: compact ? 1.5 : 0,
                    pt: compact ? 1 : 0,
                    pb: compact ? 1.25 : 0,
                    bgcolor: isSelected ? alpha(t.palette.primary.main, 0.1) : 'transparent',
                    '&:hover': { bgcolor: alpha(t.palette.primary.main, isSelected ? 0.14 : 0.05) },
                    '&:focus-visible': { outline: `2px solid ${t.palette.primary.main}`, outlineOffset: -2 },
                  })}
                >
                  <Box
                    sx={{
                      borderRight: compact ? 0 : 1,
                      borderColor: 'divider',
                      px: compact ? 0 : 1.5,
                      py: compact ? 0 : 0.5,
                      mb: compact ? 0.75 : 0,
                      minHeight: compact ? 0 : 36,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      minWidth: 0,
                    }}
                  >
                    <Box
                      aria-hidden
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        flexShrink: 0,
                        bgcolor: isSelected ? 'primary.main' : 'text.disabled',
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        // 비슷한 이름이 구분되도록 두 줄까지 보여 준다
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.35,
                        overflowWrap: 'anywhere',
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? 'primary.main' : 'text.primary',
                        // 첫 클릭 전까지 선택되지 않은 행의 이름이 깜박인다
                        animation: !interacted && !isSelected ? `${blink} 1.6s ease-in-out infinite` : 'none',
                        animationDelay: `${(i % 6) * 0.12}s`,
                        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                      }}
                    >
                      {p.name}
                    </Typography>
                  </Box>

                  <Box sx={(t) => ({ position: 'relative', minHeight: compact ? 14 : 30, ...gridLines(t.palette.divider) })}>
                    <Box
                      aria-hidden
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        left: `${left}%`,
                        width: `${width}%`,
                        minWidth: 6,
                        height: compact ? (isSelected ? 10 : 8) : isSelected ? 14 : 10,
                        borderRadius: 999,
                        bgcolor: 'primary.main',
                        opacity: isSelected ? 1 : 0.45,
                        transition: 'opacity 150ms ease, height 150ms ease',
                      }}
                    />
                  </Box>
                </Box>
                {/* 좁은 화면: 선택한 행 바로 아래에 상세를 펼친다 */}
                {compact && isSelected && detail}
              </Box>
            );
          })}
        </Box>

        {hiddenCount > 0 && (
          <Button
            fullWidth
            onClick={toggleAll}
            endIcon={showAll ? <ExpandLess /> : <ExpandMore />}
            sx={{ borderTop: 1, borderColor: 'divider', borderRadius: 0, py: 1 }}
          >
            {showAll ? '최근 프로젝트만 보기' : `전체 ${dated.length}개 보기 (+${hiddenCount})`}
          </Button>
        )}
      </Box>

      {!compact && detail}
    </Box>
  );
}
