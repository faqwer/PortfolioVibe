# PortfolioVibe

React + Rust로 만든 이력서 포트폴리오. → https://portfolio-vibe-gamma.vercel.app

| 영역 | 스택 |
| --- | --- |
| Frontend | React 19, TypeScript, Redux Toolkit (RTK Query), MUI, Vite |
| Backend | Rust, Axum, Tokio, sqlx |
| Database | Supabase (Postgres) |
| Deploy | Vercel (정적 프론트 + Rust 함수) |

## 구조

```
.
├─ src/                     # React 앱
│  ├─ components/           # Header, 섹션 컴포넌트
│  ├─ store/                # Redux store, RTK Query(resumeApi), uiSlice(테마)
│  └─ types/resume.ts       # 이력서 타입 (server/src/resume.rs와 동일)
├─ api/resume.rs            # Vercel 함수 → /api/resume
├─ server/
│  ├─ src/lib.rs            # 공통 로직 (라우터, DB, 대체 경로)
│  ├─ src/bin/server.rs     # 로컬 개발 서버 + seed 명령
│  ├─ migrations/           # DB 스키마 (sqlx)
│  └─ data/resume.json      # ← 이력서 내용 원본 (DB 시드 + 장애 시 대체 데이터)
├─ Cargo.toml               # Vercel이 루트에서 찾으므로 여기에 둠
└─ vercel.json
```

## 데이터 흐름

```
React ──RTK Query──▶ GET /api/resume (Rust)
                         ├─ Supabase 조회 성공 → 응답 (x-resume-source: db)
                         └─ 실패 또는 4초 초과 → resume.json (x-resume-source: file)
                            이후 60초간 DB 생략
```

Supabase 무료 프로젝트가 일시정지되어도 사이트는 정상적으로 보입니다.

## 로컬 실행

```bash
npm install
cp .env.example .env   # DATABASE_URL 입력 (비워두면 resume.json만 사용)
npm run seed           # 최초 1회 및 resume.json 수정 시: 스키마 생성 + 데이터 반영

# 개발: 터미널 두 개
npm run server   # Rust API  → http://127.0.0.1:8080
npm run dev      # Vite      → http://localhost:5173 (/api는 8080으로 프록시)
```

## 배포 (Vercel)

1. Vercel에서 이 GitHub 저장소를 Import (Framework: Vite는 `vercel.json`에 지정됨)
2. **Settings → Environment Variables**에 `DATABASE_URL` 등록 (Production/Preview)
3. `main`에 push하면 자동 배포

`.env` 파일은 배포하지 않습니다. 서버의 비밀 값은 Vercel 환경 변수로만 주입합니다.

## API

- `GET /api/resume` — 이력서 JSON. 헤더 `x-resume-source`로 데이터 출처 확인
- `GET /api/health` — 로컬 서버 전용

로컬 서버 환경 변수: `DATABASE_URL`, `HOST`(기본 127.0.0.1), `PORT`(기본 8080), `RESUME_PATH`, `DIST_DIR`
