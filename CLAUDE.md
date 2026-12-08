# PortfolioVibe

이력서 포트폴리오. React(루트) + Rust Axum(`server/`). 응답·주석은 한국어.

## 구조

- `src/` — React 19 + TypeScript + Vite
  - `store/resumeApi.ts` — RTK Query, `GET /api/resume`
  - `store/uiSlice.ts` — 테마(light/dark). 리듀서는 순수하게 유지, localStorage 저장은 `App.tsx`의 effect에서
  - `components/ResumeSections.tsx` — 섹션 컴포넌트, `Section.tsx`/`TechChips.tsx`가 공통 블록
  - `types/resume.ts` — 이력서 타입
- `server/` — Rust Axum
  - `src/resume.rs` — 이력서 타입 (serde, camelCase)
  - `data/resume.json` — **이력서 내용의 유일한 원본**. 요청마다 다시 읽으므로 수정 후 서버 재시작 불필요
  - 배포 시 `../dist`를 SPA fallback과 함께 서빙

## 규칙

- **`server/src/resume.rs`와 `src/types/resume.ts`는 항상 함께 수정한다.** 선택 필드는 Rust `Option<T>` + `#[serde(default, skip_serializing_if = "Option::is_none")]` ↔ TS `field?: T`, 배열은 `#[serde(default)]` ↔ `T[]`.
- 이력서 문구는 컴포넌트에 하드코딩하지 않고 `resume.json`에 둔다.
- 날짜는 `"YYYY-MM"` 문자열, `end`가 없으면 "현재"로 표시.
- MUI는 `sx`와 `Stack`/`Box` 위주. 색은 `theme.ts` 팔레트를 쓰고 하드코딩하지 않는다.
- 새 의존성은 꼭 필요할 때만.

## 명령

```bash
npm run dev      # Vite :5173, /api → :8080 프록시
npm run server   # cargo run (Rust API :8080)
npm run build    # tsc -b && vite build (타입 체크 포함)
npm start        # 빌드 후 release 서버 하나로 :8080
```

- Rust는 rustup(stable, MSVC)으로 설치됨. Bash 도구에서는 `export PATH="$HOME/.cargo/bin:$PATH"`, PowerShell에서는 `$env:PATH="$env:USERPROFILE\.cargo\bin;$env:PATH"`를 먼저 실행.
- 서버는 백그라운드로 띄우고, 확인이 끝나면 종료한다.

## Git

- **main에 직접 커밋하지 않는다.** 작업 시작 전 main에서 `<type>/<kebab-case>` 브랜치를 따고, 검증 후 `main`에 `--no-ff`로 머지한 뒤 브랜치를 삭제한다.
- 커밋 메시지: Conventional Commits + 한국어 설명 (`feat: 자격증 섹션 추가`).
- push는 사용자가 요청할 때만. 자세한 절차는 `/git-workflow`.

## 스킬

- `/resume-update` — 이력서 내용 반영
- `/add-section` — 이력서에 새 항목/섹션 추가 (rs + ts + 컴포넌트)
- `/verify` — 빌드 2종 + 서버 실행 + API/화면 확인
- `/git-workflow` — 브랜치 생성 → 커밋 → 검증 → main 머지
