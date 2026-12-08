import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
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

/** 이름 열 | 타임라인 열. 이름 열은 가로 스크롤 시 왼쪽에 고정된다. */
const GRID_COLUMNS = { xs: '148px minmax(520px, 1fr)', sm: '250px 1fr' };

interface Props {
  /** 최신순으로 정렬된 프로젝트 (첫 항목이 기본 선택) */
  projects: Project[];
}

/**
 * 프로젝트 기간을 연도 축 위의 막대로 보여 주는 타임라인 표.
 * 행을 누르면 표 아래에 해당 프로젝트의 상세가 나온다.
 */
export default function ProjectTimeline({ projects }: Props) {
  const dated = useMemo(() => projects.filter((p) => p.start), [projects]);
  const [selected, setSelected] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 좁은 화면에서 표가 가로로 스크롤될 때, 최근 연도(오른쪽 끝)가 먼저 보이게
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  const detailId = useId();

  const range = useMemo(() => {
    const now = nowYm();
    if (dated.length === 0) return { from: 0, total: 12, years: [] as number[], now };
    const startYear = Math.min(...dated.map((p) => Number(p.start!.slice(0, 4))));
    const endYear = Math.max(...dated.map((p) => Number((p.end ?? now).slice(0, 4))));
    const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);
    return { from: startYear * 12, total: years.length * 12, years, now };
  }, [dated]);

  if (dated.length === 0) return null;

  const select = (i: number) => {
    setSelected(i);
    setInteracted(true);
    // 모바일에서 상세가 화면 밖에 있으면 보이도록
    requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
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

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TouchAppOutlined sx={{ fontSize: 18 }} />
        프로젝트를 누르면 아래에 상세 정보가 표시됩니다.
      </Typography>

      <Box
        ref={scrollRef}
        sx={{
          overflowX: 'auto',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          // 스크롤 영역 안에서 고정 열 배경이 비치지 않도록
          bgcolor: 'background.paper',
        }}
      >
        <Box role="group" aria-label="프로젝트 타임라인" sx={{ minWidth: 'max-content', width: '100%' }}>
          {/* 연도 헤더 */}
          <Box
            aria-hidden
            sx={{
              display: 'grid',
              gridTemplateColumns: GRID_COLUMNS,
              borderBottom: 1,
              borderColor: 'divider',
              position: 'sticky',
              top: 0,
            }}
          >
            <Box
              sx={{
                position: 'sticky',
                left: 0,
                zIndex: 2,
                bgcolor: 'background.paper',
                borderRight: 1,
                borderColor: 'divider',
                px: 1.5,
                py: 1,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                프로젝트
              </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${yearCols}, 1fr)` }}>
              {range.years.map((y) => (
                <Typography
                  key={y}
                  variant="caption"
                  color="text.secondary"
                  sx={{ py: 1, textAlign: 'center', fontVariantNumeric: 'tabular-nums', borderLeft: 1, borderColor: 'divider' }}
                >
                  {y}
                </Typography>
              ))}
            </Box>
          </Box>

          {/* 프로젝트 행 */}
          {dated.map((p, i) => {
            const start = toMonth(p.start!);
            const end = toMonth(p.end ?? range.now);
            const left = ((start - range.from) / range.total) * 100;
            const width = (Math.max(end - start + 1, 1) / range.total) * 100;
            const isSelected = i === selected;

            return (
              <Box
                key={`${p.name}-${p.start}`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-controls={detailId}
                onClick={() => select(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                title={`${p.name} (${period(p.start!, p.end)})`}
                aria-label={`${p.name}, ${period(p.start!, p.end)}`}
                sx={(t) => ({
                  display: 'grid',
                  gridTemplateColumns: GRID_COLUMNS,
                  cursor: 'pointer',
                  borderTop: i > 0 ? 1 : 0,
                  borderColor: 'divider',
                  bgcolor: isSelected ? alpha(t.palette.primary.main, 0.1) : 'transparent',
                  '&:hover': { bgcolor: alpha(t.palette.primary.main, isSelected ? 0.14 : 0.05) },
                  '&:focus-visible': { outline: `2px solid ${t.palette.primary.main}`, outlineOffset: -2 },
                  // 고정 열도 행 배경을 따라가게
                  '& .name-cell': {
                    bgcolor: t.palette.background.paper,
                    backgroundImage: isSelected
                      ? `linear-gradient(${alpha(t.palette.primary.main, 0.1)}, ${alpha(t.palette.primary.main, 0.1)})`
                      : 'none',
                  },
                })}
              >
                <Box
                  className="name-cell"
                  sx={{
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    borderRight: 1,
                    borderColor: 'divider',
                    px: 1.5,
                    py: 0.75,
                    minHeight: 40,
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
                      wordBreak: 'keep-all',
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

                <Box sx={(t) => ({ position: 'relative', minHeight: 34, ...gridLines(t.palette.divider) })}>
                  <Box
                    aria-hidden
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      left: `${left}%`,
                      width: `${width}%`,
                      minWidth: 6,
                      height: isSelected ? 14 : 10,
                      borderRadius: 999,
                      bgcolor: 'primary.main',
                      opacity: isSelected ? 1 : 0.45,
                      transition: 'opacity 150ms ease, height 150ms ease',
                    }}
                  />
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* 선택된 프로젝트 상세 */}
      <Box
        ref={detailRef}
        id={detailId}
        aria-live="polite"
        sx={{
          mt: 2,
          p: { xs: 2, sm: 3 },
          border: 1,
          borderColor: 'primary.main',
          borderRadius: 1,
          scrollMarginTop: 16,
        }}
      >
        <ProjectEntry project={dated[selected]} />
      </Box>
    </Box>
  );
}
