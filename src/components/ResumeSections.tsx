import { Box, Link, Stack, Typography } from '@mui/material';
import type { Education, Experience, Project, SkillGroup } from '../types/resume';
import Section from './Section';
import TechChips from './TechChips';

const formatYm = (ym: string) => ym.replace('-', '.');
const period = (start: string, end?: string) => `${formatYm(start)} – ${end ? formatYm(end) : '현재'}`;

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

export function SkillsSection({ skills }: { skills: SkillGroup[] }) {
  return (
    <Section title="Skills">
      {skills.map((g) => (
        <Stack key={g.category} direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 2 }}>
          <Typography sx={{ fontWeight: 600, minWidth: 120 }}>{g.category}</Typography>
          <TechChips items={g.items} />
        </Stack>
      ))}
    </Section>
  );
}

export function ExperienceSection({ experience }: { experience: Experience[] }) {
  return (
    <Section title="Experience">
      {experience.map((e) => (
        <Stack key={`${e.company}-${e.start}`} spacing={1.25}>
          <EntryHeader title={e.company} subtitle={e.role} right={period(e.start, e.end)} />
          <Highlights items={e.highlights} />
          <TechChips items={e.tech} />
        </Stack>
      ))}
    </Section>
  );
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  return (
    <Section title="Projects">
      {projects.map((p) => (
        <Stack key={p.name} spacing={1.25}>
          <Box>
            {p.link ? (
              <Link href={p.link} target="_blank" rel="noreferrer" underline="hover" sx={{ fontWeight: 700 }}>
                {p.name}
              </Link>
            ) : (
              <Typography sx={{ fontWeight: 700 }}>{p.name}</Typography>
            )}
            <Typography color="text.secondary">{p.description}</Typography>
          </Box>
          <Highlights items={p.highlights} />
          <TechChips items={p.tech} />
        </Stack>
      ))}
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
