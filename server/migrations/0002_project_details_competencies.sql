-- 프로젝트 상세(소속 경력·고객사·기간·담당 영역), 프로필 사진, 핵심 역량 섹션.
-- 기존 0001은 수정하지 않는다. 모두 추가형 변경이라 이전 버전 코드와도 호환된다.

ALTER TABLE resume.profile
    ADD COLUMN photo text;

-- experience_id: 이 프로젝트를 수행한 회사(경력). NULL이면 개인 프로젝트
ALTER TABLE resume.projects
    ADD COLUMN experience_id int REFERENCES resume.experiences (id) ON DELETE CASCADE,
    ADD COLUMN client   text,
    ADD COLUMN start_ym text CHECK (start_ym ~ '^\d{4}-\d{2}$'),
    ADD COLUMN end_ym   text CHECK (end_ym ~ '^\d{4}-\d{2}$'),
    ADD COLUMN role     text,
    ALTER COLUMN description DROP NOT NULL;

CREATE INDEX projects_experience_id_idx ON resume.projects (experience_id);

CREATE TABLE resume.competencies (
    id          serial PRIMARY KEY,
    area        text NOT NULL,
    description text NOT NULL,
    sort_order  int  NOT NULL
);

ALTER TABLE resume.competencies ENABLE ROW LEVEL SECURITY;
