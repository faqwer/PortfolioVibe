# PortfolioVibe

React + Rust로 만든 이력서 포트폴리오.

| 영역 | 스택 |
| --- | --- |
| Frontend | React 19, TypeScript, Redux Toolkit (RTK Query), MUI, Vite |
| Backend | Rust, Axum, Tokio |

## 구조

```
.
├─ src/                  # React 앱
│  ├─ components/        # Header, 섹션 컴포넌트
│  ├─ store/             # Redux store, RTK Query(resumeApi), uiSlice(테마)
│  └─ types/resume.ts    # 이력서 타입 (server/src/resume.rs와 동일)
└─ server/               # Rust(Axum) 서버
   ├─ data/resume.json   # ← 이력서 내용은 여기만 수정
   └─ src/
```

## 실행

```bash
npm install

# 개발: 터미널 두 개
npm run server   # Rust API  → http://127.0.0.1:8080
npm run dev      # Vite      → http://localhost:5173 (/api는 8080으로 프록시)

# 배포용: React 빌드 후 Rust 서버가 dist/까지 함께 서빙
npm start        # → http://127.0.0.1:8080
```

## API

- `GET /api/health`
- `GET /api/resume` — `server/data/resume.json`을 Rust 타입으로 검증해 반환 (요청마다 다시 읽으므로 서버 재시작 불필요)

환경 변수: `PORT`(기본 8080), `RESUME_PATH`, `DIST_DIR`
