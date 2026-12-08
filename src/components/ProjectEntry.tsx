import { Box, Link, Stack, Typography } from '@mui/material';
import type { Project } from '../types/resume';
import TechChips from './TechChips';
import ContributionMeter from './ContributionMeter';
import ImageStrip from './ImageStrip';

/** resume.json에서 자체 개발 프로젝트의 client 값 */
const SELF_DEVELOPED = '자체 개발';
import { period } from '../utils/date';

export function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Box component="ul" sx={{ m: 0, pl: 2.5, '& li': { mb: 0.5, lineHeight: 1.7 } }}>
      {items.map((h) => (
        <li key={h}>{h}</li>
      ))}
    </Box>
  );
}

/** 프로젝트 한 건의 상세 정보 */
export default function ProjectEntry({ project: p }: { project: Project }) {
  const title = p.link ? (
    <Link href={p.link} target="_blank" rel="noreferrer" underline="hover" sx={{ fontWeight: 700 }}>
      {p.name}
    </Link>
  ) : (
    <Typography sx={{ fontWeight: 700 }}>{p.name}</Typography>
  );

  return (
    <Stack spacing={1.25}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 0.5 }}>
        <Box>
          {title}
          {p.client && (
            <Typography variant="body2" color="text.secondary">
              고객사 · {p.client}
            </Typography>
          )}
        </Box>
        {p.start && (
          <Typography color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            {period(p.start, p.end)}
          </Typography>
        )}
      </Stack>
      {p.role && (
        <Typography variant="body2" color="text.secondary">
          <Box component="span" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
            담당
          </Box>
          {p.role}
        </Typography>
      )}
      {p.description && <Typography color="text.secondary">{p.description}</Typography>}
      <ContributionMeter items={p.contributions ?? []} />
      <Highlights items={p.highlights} />
      {/* 고객사 결과물이면 화면 출처를 밝힌다 (자체 개발은 표시하지 않음) */}
      <ImageStrip images={p.images ?? []} name={p.name} credit={p.client !== SELF_DEVELOPED ? p.client : undefined} />
      <TechChips items={p.tech} />
    </Stack>
  );
}
