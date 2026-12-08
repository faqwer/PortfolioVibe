import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Contribution } from '../types/resume';

const label = (c: Contribution) => (c.percentMax != null ? `${c.percent}~${c.percentMax}%` : `${c.percent}%`);

/**
 * 기여도(본인 커밋 비중) 미터 목록.
 * 행마다 [구분 | 0~100% 막대 | 수치]. 범위(27~47%)는 최솟값까지 진하게, 최댓값까지 옅게 칠한다.
 */
export default function ContributionMeter({ items }: { items: Contribution[] }) {
  if (items.length === 0) return null;
  const hasScope = items.some((c) => c.scope);

  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75 }}>
        기여도{' '}
        <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
          (본인 커밋 비중)
        </Box>
      </Typography>
      <Stack spacing={0.75}>
        {items.map((c, i) => {
          const max = c.percentMax ?? c.percent;
          return (
            <Box
              key={`${c.scope ?? ''}-${i}`}
              sx={{
                display: 'grid',
                // 구분이 있으면 3열, 없으면 막대 | 수치
                gridTemplateColumns: hasScope ? 'minmax(48px, max-content) 1fr 64px' : '1fr 64px',
                alignItems: 'center',
                columnGap: 1.5,
              }}
            >
              {hasScope && (
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  {c.scope ?? '전체'}
                </Typography>
              )}
              <Box
                role="meter"
                aria-label={`${c.scope ? `${c.scope} ` : ''}본인 커밋 비중`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={c.percent}
                aria-valuetext={label(c)}
                title={`${c.scope ? `${c.scope} · ` : ''}본인 커밋 비중 ${label(c)}`}
                sx={(t) => ({
                  position: 'relative',
                  height: 8,
                  borderRadius: 999,
                  overflow: 'hidden',
                  // 같은 색 계열의 옅은 트랙
                  bgcolor: alpha(t.palette.primary.main, 0.14),
                })}
              >
                {max > c.percent && (
                  <Box
                    sx={(t) => ({
                      position: 'absolute',
                      inset: 0,
                      width: `${max}%`,
                      borderRadius: 999,
                      bgcolor: alpha(t.palette.primary.main, 0.45),
                    })}
                  />
                )}
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    width: `${c.percent}%`,
                    borderRadius: 999,
                    bgcolor: 'primary.main',
                  }}
                />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                {label(c)}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
