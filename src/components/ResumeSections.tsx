import { type ReactNode, useState } from 'react';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import type { Competency, Education, Experience, Project, SkillGroup } from '../types/resume';
import Section from './Section';
import TechChips from './TechChips';
import ProjectEntry, { Highlights } from './ProjectEntry';
import { period } from '../utils/date';
import ProjectTimeline from './ProjectTimeline';
import { useDense } from './density';

/** 개인 프로젝트 목록에서 처음에 펼쳐 보여 줄 수 */
const INITIAL_PROJECTS = 6;

function EntryHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: string }) {
  const dense = useDense();
  return (
    <Stack direction={dense ? 'column' : { xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 0.5 }}>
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
  const dense = useDense();
  return (
    <Stack direction={dense ? 'column' : { xs: 'column', sm: 'row' }} spacing={dense ? 0.75 : { xs: 0.75, sm: 2 }}>
      <Typography sx={{ fontWeight: 600, minWidth: dense ? 0 : 140, flexShrink: 0 }}>{label}</Typography>
      <Box sx={{ flex: 1 }}>{children}</Box>
    </Stack>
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

export function ExperienceSection({ experience }: { experience: Experience[] }) {
  return (
    <Section title="Experience">
      {experience.map((e) => (
        <Stack key={`${e.company}-${e.start}`} spacing={2}>
          <EntryHeader title={e.company} subtitle={e.role} right={period(e.start, e.end)} />
          <Highlights items={e.highlights} />
          <TechChips items={e.tech} />
          {e.projects.length > 0 && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 700, letterSpacing: '0.02em' }}>
                수행 프로젝트 ({e.projects.length})
              </Typography>
              <ProjectTimeline projects={e.projects} />
            </Box>
          )}
        </Stack>
      ))}
    </Section>
  );
}

/** 회사와 무관한 개인 프로젝트 */
export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = projects.length - INITIAL_PROJECTS;
  const visible = expanded || hidden <= 0 ? projects : projects.slice(0, INITIAL_PROJECTS);

  return (
    <Section title={`Projects (${projects.length})`}>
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
    </Section>
  );
}
