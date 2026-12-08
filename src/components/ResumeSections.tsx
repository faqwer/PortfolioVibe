import { type ReactNode, useState } from 'react';
import { Box, Button, Divider, Link, Stack, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import type { Competency, Education, Experience, Project, SkillGroup } from '../types/resume';
import Section from './Section';
import TechChips from './TechChips';

const formatYm = (ym: string) => ym.replace('-', '.');
const period = (start: string, end?: string) => `${formatYm(start)} – ${end ? formatYm(end) : '현재'}`;

/** 처음에 펼쳐 보여 줄 프로젝트 수 */
const INITIAL_PROJECTS = 6;

function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Box component="ul" sx={{ m: 0, pl: 2.5, '& li': { mb: 0.5, lineHeight: 1.7 } }}>
      {items.map((h) => (
        <li key={h}>{h}</li>
      ))}
    </Box>
  );
}

function EntryHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: string }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 0.5 }}>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </Box>
      {right && (
        <Typography color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
          {right}
        </Typography>
      )}
    </Stack>
  );
}

/** 라벨 열 + 내용 열 (좁은 화면에서는 위아래로) */
function LabeledRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.75, sm: 2 }}>
      <Typography sx={{ fontWeight: 600, minWidth: 140, flexShrink: 0 }}>{label}</Typography>
      <Box sx={{ flex: 1 }}>{children}</Box>
    </Stack>
  );
}

export function CompetenciesSection({ competencies }: { competencies: Competency[] }) {
  return (
    <Section title="Core Competencies">
      {competencies.map((c) => (
        <LabeledRow key={c.area} label={c.area}>
          <Typography sx={{ lineHeight: 1.7 }}>{c.description}</Typography>
        </LabeledRow>
      ))}
    </Section>
  );
}

export function SkillsSection({ skills }: { skills: SkillGroup[] }) {
  return (
    <Section title="Technical Skills">
      {skills.map((g) => (
        <LabeledRow key={g.category} label={g.category}>
          <TechChips items={g.items} />
        </LabeledRow>
      ))}
    </Section>
  );
}

function ProjectEntry({ project: p }: { project: Project }) {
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
      <Highlights items={p.highlights} />
      <TechChips items={p.tech} />
    </Stack>
  );
}

/** 프로젝트 목록. 처음엔 INITIAL_PROJECTS개만 보여 주고 '더 보기'로 펼친다. */
function ProjectList({ projects }: { projects: Project[] }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = projects.length - INITIAL_PROJECTS;
  const visible = expanded || hidden <= 0 ? projects : projects.slice(0, INITIAL_PROJECTS);

  return (
    <Stack spacing={3}>
      {visible.map((p, i) => (
        <Stack key={`${p.name}-${p.start ?? i}`} spacing={3}>
          {i > 0 && <Divider />}
          <ProjectEntry project={p} />
        </Stack>
      ))}
      {hidden > 0 && (
        <Button
          onClick={() => setExpanded((v) => !v)}
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
          sx={{ alignSelf: 'center' }}
        >
          {expanded ? '접기' : `프로젝트 ${hidden}개 더 보기`}
        </Button>
      )}
    </Stack>
  );
}

export function ExperienceSection({ experience }: { experience: Experience[] }) {
  return (
    <Section title="Experience">
      {experience.map((e) => (
        <Stack key={`${e.company}-${e.start}`} spacing={2}>
          <EntryHeader title={e.company} subtitle={e.role} right={period(e.start, e.end)} />
          <Highlights items={e.highlights} />
          <TechChips items={e.tech} />
          {e.projects.length > 0 && (
            <Box
              sx={{
                mt: 1,
                pl: { xs: 2, sm: 3 },
                borderLeft: 2,
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="subtitle2"
                color="primary"
                sx={{ mb: 2, fontWeight: 700, letterSpacing: '0.02em' }}
              >
                수행 프로젝트 ({e.projects.length})
              </Typography>
              <ProjectList projects={e.projects} />
            </Box>
          )}
        </Stack>
      ))}
    </Section>
  );
}

/** 회사와 무관한 개인 프로젝트 */
export function ProjectsSection({ projects }: { projects: Project[] }) {
  return (
    <Section title={`Side Projects (${projects.length})`}>
      <ProjectList projects={projects} />
    </Section>
  );
}

export function EducationSection({ education }: { education: Education[] }) {
  return (
    <Section title="Education">
      {education.map((ed) => (
        <EntryHeader key={ed.school} title={ed.school} subtitle={ed.degree} right={period(ed.start, ed.end)} />
      ))}
    </Section>
  );
}
