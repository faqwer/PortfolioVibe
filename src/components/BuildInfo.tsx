import { Fragment } from 'react';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import ArrowForward from '@mui/icons-material/ArrowForward';
import SubdirectoryArrowRight from '@mui/icons-material/SubdirectoryArrowRight';
import GitHub from '@mui/icons-material/GitHub';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import PostAddOutlined from '@mui/icons-material/PostAddOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import WebOutlined from '@mui/icons-material/WebOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import RuleOutlined from '@mui/icons-material/RuleOutlined';
import type { SvgIconComponent } from '@mui/icons-material';
import Section from './Section';
import TechChips from './TechChips';
import {
  REPO_URL,
  type AiIcon,
  aiSetup,
  fallback,
  intro,
  requestFlow,
  rules,
  stack,
  whoLabel,
  workflow,
} from '../content/buildInfo';

/** 화살표: 데스크톱은 →, 모바일(세로 배치)은 ↓ */
function FlowArrow() {
  return (
    <Box aria-hidden sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.disabled' }}>
      <ArrowForward sx={{ transform: { xs: 'rotate(90deg)', md: 'none' } }} />
    </Box>
  );
}

/** 요청 흐름 다이어그램: 브라우저 → RTK Query → Vercel 함수 → Supabase, 실패 시 resume.json */
function ArchitectureDiagram() {
  return (
    <Box
      component="figure"
      aria-label="요청 흐름: 브라우저에서 RTK Query, Vercel Rust 함수를 거쳐 Supabase를 조회하고, 실패하면 내장된 resume.json으로 응답"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr auto 1fr auto 1fr auto 1fr' },
        gap: { xs: 1, md: 1.5 },
      }}
    >
      {requestFlow.map((n, i) => (
        <Fragment key={n.title}>
          {i > 0 && <FlowArrow />}
          <Box
            sx={(t) => ({
              p: 1.75,
              borderRadius: 1,
              border: 1,
              borderColor: 'primary.main',
              bgcolor: alpha(t.palette.primary.main, 0.06),
            })}
          >
            <Typography sx={{ fontWeight: 700 }}>{n.title}</Typography>
            <Typography variant="body2" color="primary" sx={{ fontWeight: 600, mb: 0.75 }}>
              {n.subtitle}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.secondary', typography: 'body2', '& li': { lineHeight: 1.6 } }}>
              {n.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </Box>
          </Box>
        </Fragment>
      ))}

      {/* 대체 경로: Vercel 함수 열 아래에서 시작 */}
      <Box sx={{ gridColumn: { xs: 'auto', md: '5 / 8' }, mt: { xs: 1, md: 0 } }}>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary', mb: 0.75 }}>
          <SubdirectoryArrowRight aria-hidden sx={{ fontSize: 20 }} />
          <Typography variant="body2">DB 실패·지연 시 Vercel 함수가 대신 응답</Typography>
        </Stack>
        <Box sx={{ p: 1.75, borderRadius: 1, border: 1, borderStyle: 'dashed', borderColor: 'text.disabled' }}>
          <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{fallback.title}</Typography>
          <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.secondary', typography: 'body2', '& li': { lineHeight: 1.6 } }}>
            {fallback.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function Workflow() {
  return (
    <Box
      component="ol"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        gap: 1.5,
      }}
    >
      {workflow.map((s, i) => (
        <Box component="li" key={s.title} sx={{ p: 1.75, border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Box
                aria-hidden
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  typography: 'caption',
                  fontWeight: 700,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </Box>
              <Typography sx={{ fontWeight: 700 }}>{s.title}</Typography>
            </Stack>
            <Chip
              label={whoLabel[s.who]}
              size="small"
              color={s.who === 'ai' ? 'primary' : 'default'}
              variant={s.who === 'auto' ? 'filled' : 'outlined'}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
            {s.detail}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function Rules() {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5 }}>
      {rules.map((r) => (
        <Box key={r.title} sx={{ p: 1.75, border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <Typography sx={{ fontWeight: 700, mb: 0.75 }}>{r.title}</Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.25, color: 'text.secondary', typography: 'body2', '& li': { mb: 0.5, lineHeight: 1.6 } }}>
            {r.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

const AI_ICONS: Record<AiIcon, SvgIconComponent> = {
  resume: ArticleOutlined,
  add: PostAddOutlined,
  verify: FactCheckOutlined,
  git: AccountTreeOutlined,
  browser: WebOutlined,
  review: ShieldOutlined,
};

function DownArrow({ label }: { label?: string }) {
  return (
    <Stack aria-hidden={!label} sx={{ alignItems: 'center', color: 'text.secondary', py: 0.5 }}>
      <ArrowDownward sx={{ fontSize: 18, color: 'text.disabled' }} />
      {label && <Typography sx={{ fontWeight: 700, color: 'text.primary', mt: 0.25 }}>{label}</Typography>}
    </Stack>
  );
}

function AiCard({ name, icon, detail, mono }: { name: string; icon: AiIcon; detail: string; mono?: boolean }) {
  const Icon = AI_ICONS[icon];
  return (
    <Box sx={{ p: 1.75, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paper' }}>
      <Icon aria-hidden sx={{ fontSize: 20, color: 'primary.main', mb: 0.5 }} />
      <Typography sx={{ fontWeight: 700, fontFamily: mono ? 'monospace' : undefined }}>{name}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.6 }}>
        {detail}
      </Typography>
    </Box>
  );
}

const cardGrid = { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5 } as const;

/** AI 구성도: 메인 에이전트 → (CLAUDE.md 규칙) → 스킬·도구 → 필요할 때만 서브에이전트 */
function AiSetupDiagram() {
  return (
    <Box component="figure" aria-label="AI 구성: 메인 에이전트 하나가 CLAUDE.md 규칙을 따르며 필요한 스킬과 도구를 골라 쓰고, 서브에이전트는 필요할 때만 실행" sx={{ m: 0, p: { xs: 1.5, sm: 2 }, border: 1, borderColor: 'divider', borderRadius: 1 }}>
      <Box sx={(t) => ({ p: 2, borderRadius: 1, textAlign: 'center', bgcolor: alpha(t.palette.primary.main, 0.1) })}>
        <Typography sx={{ fontWeight: 700 }}>{aiSetup.main.title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {aiSetup.main.detail}
        </Typography>
      </Box>

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'center', mt: 1.5, color: 'text.secondary' }}>
        <RuleOutlined aria-hidden sx={{ fontSize: 18, color: 'primary.main' }} />
        <Typography variant="body2">
          <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {aiSetup.rules.title}
          </Box>{' '}
          · {aiSetup.rules.detail}
        </Typography>
      </Stack>

      <DownArrow label={aiSetup.skillsLabel} />
      <Box sx={{ ...cardGrid, mt: 1 }}>
        {aiSetup.skills.map((s) => (
          <AiCard key={s.name} name={s.name} icon={s.icon} detail={s.detail} mono />
        ))}
      </Box>

      <Typography variant="body2" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>
        {aiSetup.toolsLabel}
      </Typography>
      <Box sx={cardGrid}>
        {aiSetup.tools.map((s) => (
          <AiCard key={s.name} name={s.name} icon={s.icon} detail={s.detail} />
        ))}
      </Box>

      <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 2.5, pt: 2.5 }}>
        <Box sx={(t) => ({ p: 2, borderRadius: 1, textAlign: 'center', border: 1, borderStyle: 'dashed', borderColor: 'divider', bgcolor: alpha(t.palette.text.primary, 0.03) })}>
          <Typography sx={{ fontWeight: 700 }}>{aiSetup.subagent.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {aiSetup.subagent.detail}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function RepoLink({ path, children }: { path: string; children: string }) {
  return (
    <Link href={path ? `${REPO_URL}/${path}` : REPO_URL} target="_blank" rel="noreferrer" underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
      <GitHub sx={{ fontSize: 18 }} />
      {children}
    </Link>
  );
}

/** "제작 과정" 탭: 아키텍처, 기술 스택, 개발 흐름, AI 협업 규칙 */
export default function BuildInfo() {
  return (
    <Stack spacing={2.5} sx={{ pb: 8 }}>
      <Box sx={{ pt: { xs: 1, sm: 2 }, pb: { xs: 1, sm: 2 } }}>
        <Typography variant="h1" sx={{ fontSize: { xs: '1.75rem', sm: '2.25rem' } }}>
          이 사이트는 이렇게 만들었습니다
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.8 }}>
          {intro}
        </Typography>
        <Box sx={{ mt: 1.5 }}>
          <RepoLink path="">github.com/faqwer/PortfolioVibe</RepoLink>
        </Box>
      </Box>

      <Section title="Architecture">
        <ArchitectureDiagram />
      </Section>

      <Section title="Tech Stack">
        <Stack spacing={1.5}>
          {stack.map((g) => (
            <Stack key={g.layer} direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.75, sm: 2 }}>
              <Typography sx={{ fontWeight: 700, minWidth: { sm: 96 }, pt: { sm: 0.25 } }}>{g.layer}</Typography>
              <TechChips items={g.items} />
            </Stack>
          ))}
        </Stack>
      </Section>

      <Section title="Workflow">
        <Typography color="text.secondary">기능 하나가 배포되기까지의 흐름입니다. 사람은 요청과 승인, AI는 구현과 검증을 맡습니다.</Typography>
        <Workflow />
      </Section>

      <Section title="AI Setup">
        <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
          {aiSetup.intro}
        </Typography>
        <AiSetupDiagram />
      </Section>

      <Section title="AI Rules">
        <Typography color="text.secondary">
          AI 에이전트는 작업 전 저장소의 CLAUDE.md를 읽고 아래 규칙을 따릅니다.
        </Typography>
        <Rules />
        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 2 }}>
          <RepoLink path="blob/main/CLAUDE.md">CLAUDE.md 전문</RepoLink>
          <RepoLink path="tree/main/.claude/skills">스킬 정의</RepoLink>
        </Stack>
      </Section>
    </Stack>
  );
}
