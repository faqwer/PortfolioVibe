# PortfolioVibe

이력서 포트폴리오. React(루트) + Rust Axum + Supabase(Postgres). Vercel 배포. 응답·주석은 한국어.

- Production: https://portfolio-vibe-gamma.vercel.app (공개)
- Preview: `https://portfolio-vibe-git-<branch의 /를 ->-faqwer.vercel.app` (Vercel 로그인 필요)

## 구조

- `src/` — React 19 + TypeScript + Vite
  - `store/resumeApi.ts` — RTK Query, `GET /api/resume`
  - `store/uiSlice.ts` — 테마(light/dark). 리듀서는 순수하게 유지, localStorage 저장은 `App.tsx`의 effect에서
  - `components/ResumeSections.tsx` — 섹션 컴포넌트, `Section.tsx`/`TechChips.tsx`가 공통 블록
  - `types/resume.ts` — 이력서 타입
- `Cargo.toml` — **루트에 있음** (Vercel Rust 런타임 요구). 루트 `src/`는 React이므로 Cargo 자동 탐색을 끄고 lib/bin 경로를 명시
- `server/src/lib.rs` (`portfolio` 크레이트) — 공통 로직: `api_router()`, `get_resume`
  - `resume.rs` — 이력서 타입 (serde camelCase + sqlx `FromRow`)
  - `db.rs` — Supabase 조회(`fetch_resume`), `seed`(마이그레이션 + resume.json → DB)
  - `source.rs` — **DB 우선, 실패/4초 초과 시 resume.json으로 대체**, 실패 후 60초간 DB 생략. 응답 헤더 `x-resume-source: db|file`
- `server/src/bin/server.rs` — 로컬 개발 서버(:8080, dist 서빙) + `seed` 명령
- `api/resume.rs` — Vercel 함수(`/api/resume`). 같은 `api_router` 사용, 대체 데이터는 빌드 시 내장된 resume.json
- `server/migrations/` — sqlx 마이그레이션. 테이블은 `resume` 스키마(PostgREST 비노출) + RLS 활성
- `server/data/resume.json` — **이력서 내용의 원본.** 수정 후 `npm run seed`로 DB에 반영. DB 장애 시 대체 데이터이기도 함
- `vercel.json` — Vite 빌드(`dist`) + `/api/*` 외 SPA rewrite

## 규칙

- **이력서 스키마는 네 곳이 한 세트**: `server/src/resume.rs` ↔ `src/types/resume.ts` ↔ `server/migrations/*.sql` ↔ `server/src/db.rs`(SELECT/INSERT). 하나를 바꾸면 전부 맞춘다.
  - 선택 필드: Rust `Option<T>` + `#[serde(default, skip_serializing_if = "Option::is_none")]` ↔ TS `field?: T` ↔ nullable 컬럼
  - 배열: `#[serde(default)] Vec<String>` ↔ `string[]` ↔ `text[] NOT NULL DEFAULT '{}'`
  - DB 컬럼명이 다르면 SELECT에서 alias (`start_ym AS start`, `end_ym AS "end"`)
- 이미 적용된 마이그레이션 파일은 수정하지 않는다. 스키마 변경은 새 번호의 파일로 (`0002_*.sql`).
- **회사에서 한 프로젝트는 `experience[].projects`에** 넣는다(DB: `projects.experience_id`). 최상위 `projects`는 회사와 무관한 개인 프로젝트 전용. `client`는 고객사(발주처)이지 근무 회사가 아니다.
- 프로필 사진: 파일은 `public/`에 두고 `basics.photo`에 경로(`/profile.jpg`)를 적는다. 없으면 이름 첫 글자 자리 표시.
- 이력서 문구는 컴포넌트에 하드코딩하지 않고 `resume.json`에 둔다.
- 날짜는 `"YYYY-MM"` 문자열, `end`가 없으면 "현재"로 표시.
- MUI는 `sx`와 `Stack`/`Box` 위주. 색은 `theme.ts` 팔레트를 쓰고 하드코딩하지 않는다.
- 새 의존성은 꼭 필요할 때만.
- **Rust 코드·의존성은 rustc 1.92(Vercel 빌드 환경)에서 빌드돼야 한다.** `Cargo.toml`의 `rust-version = "1.92"` 덕분에 `cargo update`/`cargo add`는 호환 버전만 고른다. 의존성을 바꾸면 `cargo +1.92 build --bins`로 확인. Vercel의 rustc가 올라가면 `rust-version`도 함께 올린다.

## 비밀 정보

- `DATABASE_URL`은 로컬에선 루트 `.env`(git 제외, `.env.example` 참고), Vercel에선 프로젝트 Environment Variables. **값을 코드·커밋·응답에 넣지 않는다.**
- Supabase는 **Session pooler** 접속 문자열 사용 (Direct는 IPv6 전용, Transaction pooler는 sqlx prepared statement와 충돌 가능).

## 명령

```bash
npm run dev      # Vite :5173, /api → :8080 프록시
npm run server   # cargo run --bin server (Rust API :8080)
npm run seed     # 마이그레이션 + resume.json → Supabase
npm run build    # tsc -b && vite build (타입 체크 포함)
npm start        # 빌드 후 release 서버 하나로 :8080
cargo build      # lib + server + resume(Vercel 함수) 전부
```

- Rust는 rustup(stable, MSVC)으로 설치됨. Bash 도구에서는 `export PATH="$HOME/.cargo/bin:$PATH"`, PowerShell에서는 `$env:PATH="$env:USERPROFILE\.cargo\bin;$env:PATH"`를 먼저 실행.
- 서버는 백그라운드로 띄우고, 확인이 끝나면 종료한다.
- `vercel dev`/prebuilt 배포는 Windows에서 Rust 지원이 제한적 → 로컬 확인은 `npm run server`, 배포는 git push(Vercel이 빌드).

## Git

- **원격 브랜치 방식. main에 직접 커밋·push하지 않는다.** 최신 main에서 `<type>/<kebab-case>` 브랜치를 따서 커밋 → 로컬 검증 → **브랜치를 GitHub에 push**(Vercel Preview 배포) → PR → **사용자 승인 후** merge commit으로 main 머지(Vercel Production 배포) → 로컬 main pull, 브랜치 삭제.
- 작업 브랜치 push는 흐름의 일부로 허용. main 머지는 반드시 사용자 승인.
- 커밋 메시지: Conventional Commits + 한국어 설명 (`feat: 자격증 섹션 추가`).
- `gh` CLI 미설치: PR은 `https://github.com/faqwer/PortfolioVibe/compare/main...<branch>?expand=1` 링크로 사용자에게 요청. 자세한 절차는 `/git-workflow`.

## 스킬

- `/resume-update` — 이력서 내용 반영 (+ seed)
- `/add-section` — 이력서에 새 항목/섹션 추가 (rs + ts + 마이그레이션 + db.rs + 컴포넌트)
- `/verify` — 빌드 2종 + 서버 실행 + API/화면 확인
- `/git-workflow` — 브랜치 생성 → 커밋 → 검증 → 브랜치 push(Preview) → PR → 승인 후 main 머지
