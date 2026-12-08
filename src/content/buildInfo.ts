// "제작 과정" 탭의 내용. 이력서 데이터가 아니라 이 사이트 자체에 대한 설명이다.
// 구조·규칙이 바뀌면 CLAUDE.md와 함께 맞춘다.

export const REPO_URL = 'https://github.com/faqwer/PortfolioVibe';

export const intro =
  '이 사이트는 Claude Code(AI 코딩 에이전트)와 함께 "바이브 코딩"으로 만들었습니다. ' +
  '사람은 요구사항과 판단을, AI는 구현·검증을 맡고, 둘 다 저장소의 CLAUDE.md 규칙을 따릅니다.';

/** 요청이 지나가는 경로 (왼쪽 → 오른쪽) */
export interface FlowNode {
  title: string;
  subtitle: string;
  items: string[];
}

export const requestFlow: FlowNode[] = [
  { title: '브라우저', subtitle: 'React SPA', items: ['React 19 · TypeScript', 'MUI v9', 'Redux Toolkit'] },
  { title: 'RTK Query', subtitle: 'GET /api/resume', items: ['응답 캐시', '로딩·에러 상태'] },
  { title: 'Vercel 함수', subtitle: 'Rust · Axum', items: ['서버리스 (서울 icn1)', 'sqlx로 DB 조회'] },
  { title: 'Supabase', subtitle: 'Postgres', items: ['resume 스키마', 'RLS 활성'] },
];

export const fallback = {
  title: 'resume.json (빌드 시 내장)',
  items: [
    'DB 오류 또는 4초 초과 시 내장 JSON으로 응답',
    '실패 후 60초 동안은 DB를 건너뛰어 바로 응답',
    '응답 헤더 x-resume-source: db | file 로 출처 표시',
  ],
};

export const stack: { layer: string; items: string[] }[] = [
  { layer: 'Frontend', items: ['React 19', 'TypeScript 7', 'Vite 8', 'MUI v9', 'Redux Toolkit · RTK Query', 'oxlint'] },
  { layer: 'Backend', items: ['Rust (edition 2024)', 'Axum 0.8', 'sqlx 0.8', 'Tokio', 'vercel_runtime'] },
  { layer: 'Data', items: ['Supabase Postgres', 'sqlx 마이그레이션', 'resume.json (원본·대체 데이터)'] },
  { layer: 'Infra', items: ['Vercel (정적 + Rust 함수)', 'GitHub', 'Preview / Production 배포'] },
  { layer: 'AI', items: ['Claude Code', 'CLAUDE.md', '프로젝트 스킬 4종'] },
];

/** 기능 하나가 배포되기까지 */
export const workflow: { title: string; detail: string; who: 'me' | 'ai' | 'auto' }[] = [
  { title: '요청', detail: '원하는 기능·수정을 한국어로 설명', who: 'me' },
  { title: '작업 브랜치', detail: '최신 main에서 <type>/<kebab-case> 브랜치 생성', who: 'ai' },
  { title: '구현', detail: '스키마 4곳(Rust·TS·마이그레이션·db.rs)을 한 세트로 수정', who: 'ai' },
  { title: '검증', detail: '/verify — cargo·npm 빌드, 서버 실행, API·화면 확인', who: 'ai' },
  { title: '브랜치 push', detail: 'Conventional Commits(한국어)로 커밋 후 GitHub에 push', who: 'ai' },
  { title: 'Preview', detail: 'Vercel이 브랜치별 미리보기 URL을 자동 빌드', who: 'auto' },
  { title: 'PR · 승인', detail: '변경 내용을 확인하고 직접 merge commit으로 머지', who: 'me' },
  { title: 'Production', detail: 'main 머지 시 자동 배포, 필요하면 seed로 DB 반영', who: 'auto' },
];

export const whoLabel = { me: '사람', ai: 'AI', auto: '자동' } as const;

/** CLAUDE.md에서 골라 낸 규칙 */
export const rules: { title: string; items: string[] }[] = [
  {
    title: '데이터·스키마',
    items: [
      '이력서 문구는 컴포넌트에 하드코딩하지 않고 resume.json에 둔다',
      '스키마는 resume.rs ↔ resume.ts ↔ 마이그레이션 ↔ db.rs 네 곳을 함께 바꾼다',
      '적용된 마이그레이션은 수정하지 않고 새 번호 파일로 추가한다',
      '회사에서 한 프로젝트는 해당 경력 아래에, 개인 프로젝트만 최상위에',
    ],
  },
  {
    title: 'Git·배포',
    items: [
      'main에 직접 커밋·push하지 않는다 — 항상 작업 브랜치 → PR',
      'main 머지는 반드시 사람의 승인 후',
      '커밋 메시지는 Conventional Commits + 한국어 설명',
    ],
  },
  {
    title: '코드 품질',
    items: [
      'MUI는 sx와 Stack/Box 위주, 색은 테마 팔레트만 사용',
      '새 의존성은 꼭 필요할 때만',
      'Rust는 Vercel 빌드 환경(rustc 1.92)에서 빌드돼야 한다',
      '응답·주석은 한국어',
    ],
  },
  {
    title: '보안',
    items: [
      'DATABASE_URL은 .env(로컬)와 Vercel 환경 변수에만 — 코드·커밋·응답에 넣지 않는다',
      'DB 테이블은 공개 API에 노출되지 않는 스키마 + RLS',
    ],
  },
];

/** AI 구성: 메인 에이전트 하나 + 필요할 때 쓰는 스킬·도구 + 드물게 서브에이전트 */
export const aiSetup = {
  intro:
    '시작할 때 에이전트를 역할별로 여러 개 나눌지, 하나의 에이전트에 절차를 스킬로 붙일지 고민했습니다. ' +
    '1인 프로젝트에서는 에이전트를 나누면 맥락이 끊기고 비용만 늘어난다고 보고, 메인 에이전트 하나에 규칙과 스킬을 붙이는 구조로 시작했습니다.',
  main: { title: 'Claude Code (메인 에이전트 하나)', detail: '개발 · 분석 · 수정 · 검증 총괄' },
  rules: { title: 'CLAUDE.md', detail: '항상 읽는 프로젝트 규칙 — 스키마 동기화, Git 흐름, 비밀 정보, rustc 1.92' },
  skillsLabel: '필요한 스킬을 골라 사용',
  skills: [
    { name: '/resume-update', icon: 'resume', detail: '이력서 내용을 resume.json에 반영하고 DB에 seed' },
    { name: '/add-section', icon: 'add', detail: '새 섹션·필드 — Rust·TS 타입, 마이그레이션, 컴포넌트를 한 번에' },
    { name: '/verify', icon: 'verify', detail: '빌드·타입 체크·린트 + 서버 실행, API·화면 확인' },
    { name: '/git-workflow', icon: 'git', detail: '브랜치 → 커밋 → push(Preview) → PR → 승인 후 머지' },
  ],
  toolsLabel: '외부 도구·내장 기능',
  tools: [
    { name: 'Claude in Chrome', icon: 'browser', detail: '실제 브라우저로 데스크톱·모바일(390px) 화면 확인' },
    { name: '/code-review · /security-review', icon: 'review', detail: '필요할 때 쓰는 내장 코드·보안 리뷰' },
  ],
  subagent: { title: '필요할 때만 서브에이전트', detail: '대규모 조사 · 병렬 작업 · 독립 검증 — 이 사이트에서는 거의 쓰지 않음' },
} as const;

export type AiIcon = (typeof aiSetup.skills)[number]['icon'] | (typeof aiSetup.tools)[number]['icon'];
