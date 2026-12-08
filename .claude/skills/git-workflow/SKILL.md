---
name: git-workflow
description: PortfolioVibe의 Git 작업 흐름. main에서 작업 브랜치를 따서 작업·커밋하고, 검증 후 main에 머지한다. 새 작업을 시작할 때(브랜치 생성), 커밋할 때, 작업을 마무리하고 main에 합칠 때 사용.
---

# git-workflow

규칙: **main에 직접 커밋하지 않는다.** 항상 `main` → 작업 브랜치 → 커밋 → 검증 → `main`에 `--no-ff` 머지.

## 1. 시작 — 작업 브랜치 생성

코드를 고치기 전에 실행한다.

```bash
cd /s/wd/PortfolioVibe
git status --short          # 깨끗하지 않으면 사용자에게 먼저 확인
git switch main
git switch -c <type>/<짧은-설명>
```

브랜치 이름: `<type>/<kebab-case>` (영문)
- `feat/` 기능·섹션 추가, `fix/` 버그, `content/` 이력서 내용(resume.json) 수정, `style/` 디자인, `chore/` 설정·의존성·도구, `docs/` 문서
- 예: `content/initial-resume`, `feat/certifications-section`, `style/dark-theme-tune`

이미 작업 브랜치 위에 있고 같은 작업의 연장이면 새로 만들지 않는다.

## 2. 커밋

```bash
git status --short
git diff            # 변경 내용 검토
git add <관련 파일만>  # git add -A 대신 파일을 지정
git commit -m "<type>: <한국어 요약>"
```

- 메시지: Conventional Commits, 설명은 한국어, 50자 내외 명령형 요약. 필요하면 빈 줄 뒤 본문에 "왜"를 적는다.
  - 예: `feat: 자격증 섹션 추가`, `content: 경력 사항 반영`, `fix: 다크 모드 칩 대비 수정`
- 메시지 끝에 시스템이 지정한 Co-Authored-By 줄을 붙인다.
- 절대 커밋하지 않을 것: `dist/`, `target/`, `node_modules/`, `.env`(`.env.example`은 OK), `.vercel/`, `.claude/settings.local.json`, 비밀 정보(접속 문자열·키). diff에 `postgresql://...:비밀번호@` 같은 값이 보이면 즉시 멈춘다. 스테이징 목록에 보이면 멈추고 보고.
- 논리적으로 다른 변경은 커밋을 나눈다 (예: 스키마 변경 / 내용 반영).

## 3. 마무리 — main에 머지

1. `/verify` 스킬로 빌드·API·화면을 확인한다. 실패하면 머지하지 않는다.
2. 작업 트리가 깨끗한지 확인 (`git status --short`가 비어 있어야 함).
3. 머지:

```bash
git switch main
git merge --no-ff <branch> -m "Merge branch '<branch>'"
git branch -d <branch>
git log --oneline --graph -n 10
```

- 충돌이 나면 임의로 해결하지 말고 충돌 파일과 내용을 사용자에게 보고한다.
- 원격(origin)이 설정되어 있어도 **push는 사용자가 요청할 때만** 한다.

## 4. 보고

브랜치 이름, 커밋 목록(해시 + 메시지), 머지 여부를 짧게.
