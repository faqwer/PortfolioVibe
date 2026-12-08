---
name: git-workflow
description: PortfolioVibe의 Git 작업 흐름(원격 브랜치 방식). main에서 작업 브랜치를 따서 커밋하고, 브랜치를 GitHub에 push해 Vercel Preview 배포로 확인한 뒤 PR로 main에 머지한다. 새 작업 시작(브랜치 생성), 커밋, push, PR, 머지 시 사용.
---

# git-workflow (원격 브랜치 방식)

규칙
- **main에 직접 커밋·push하지 않는다.** main은 GitHub에서 PR 머지로만 바뀐다.
- `main`에 머지되면 Vercel **Production**이 배포된다. 작업 브랜치를 push하면 Vercel **Preview**가 배포된다.
- **작업 브랜치 push는 이 흐름의 일부로 허용**된다. **main 머지는 사용자 승인 후에만** 한다.

## 1. 시작 — 최신 main에서 브랜치 생성

```bash
cd /s/wd/PortfolioVibe
git status --short                 # 깨끗하지 않으면 사용자에게 먼저 확인
git switch main && git pull --ff-only
git switch -c <type>/<짧은-설명>
```

브랜치 이름: `<type>/<kebab-case>` (영문)
- `feat/` 기능·섹션 추가, `fix/` 버그, `content/` 이력서 내용(resume.json), `style/` 디자인, `chore/` 설정·의존성·도구, `docs/` 문서
- 예: `content/initial-resume`, `feat/certifications-section`

이미 작업 브랜치 위에 있고 같은 작업의 연장이면 새로 만들지 않는다.

## 2. 커밋

```bash
git status --short
git diff                 # 변경 내용 검토
git add <관련 파일만>      # git add -A 대신 파일을 지정
git commit -m "<type>: <한국어 요약>"
```

- 메시지: Conventional Commits, 설명은 한국어, 50자 내외 요약. 필요하면 빈 줄 뒤 본문에 "왜"를 적는다.
- 메시지 끝에 시스템이 지정한 Co-Authored-By 줄을 붙인다.
- 절대 커밋하지 않을 것: `dist/`, `target/`, `node_modules/`, `.env`(`.env.example`은 OK), `.vercel/`, `.claude/settings.local.json`, 비밀 정보(접속 문자열·키). diff에 `postgresql://...:비밀번호@` 같은 값이 보이면 즉시 멈춘다.
- 논리적으로 다른 변경은 커밋을 나눈다.

## 3. 로컬 검증 → 브랜치 push

1. `/verify` 스킬로 빌드·API·화면을 확인한다. 실패하면 push하지 않는다.
2. push:

```bash
git push -u origin <branch>
```

## 4. PR 생성

- `gh`가 설치·로그인되어 있으면:
  ```bash
  gh pr create --base main --head <branch> --title "<첫 커밋 메시지와 같은 형식>" --body "<변경 요약, 검증 결과>"
  ```
  PR 본문 끝에는 시스템이 지정한 PR attribution 줄을 붙인다.
- `gh`가 없으면 사용자에게 PR 생성 링크를 준다:
  `https://github.com/faqwer/PortfolioVibe/compare/main...<branch>?expand=1`

## 5. Preview 배포 확인

- Vercel이 브랜치 push마다 Preview를 배포한다. 빌드가 실패하면 브랜치에서 고쳐 다시 push한다 (main은 영향 없음).
- Preview URL은 `https://portfolio-vibe-git-<branch에서 /를 -로>-faqwer.vercel.app` 형식이며 Vercel 로그인이 필요하다. 사용자가 로그인한 브라우저(Claude in Chrome)로 확인하거나 사용자에게 확인을 요청한다.
- 확인 항목: 페이지 렌더링, `/api/resume`의 `x-resume-source` 헤더(`db` 기대).

## 6. 머지 (사용자 승인 후)

- 사용자에게 PR 링크·검증 결과를 보고하고 머지 승인을 받는다.
- 머지 방식은 **Create a merge commit** (브랜치 이력 보존). Squash/Rebase는 쓰지 않는다.
  - 사용자가 GitHub 웹에서 직접 머지하거나,
  - 승인을 받은 뒤 `gh pr merge <번호> --merge --delete-branch`
- 머지 후 로컬 정리:

```bash
git switch main && git pull --ff-only
git branch -d <branch>
git fetch --prune
```

- 충돌이 나면 임의로 해결하지 말고 충돌 파일과 내용을 사용자에게 보고한다.

## 7. 보고

브랜치 이름, 커밋 목록(해시 + 메시지), PR 링크, Preview 확인 결과, 머지 여부를 짧게.
