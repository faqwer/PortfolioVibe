-- 프로젝트 기여도(본인 커밋 비중)와 이미지 경로
-- contributions: [{ "scope"?: "중3", "percent": 37, "percentMax"?: 47 }, ...]
ALTER TABLE resume.projects
    ADD COLUMN contributions jsonb  NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN images        text[] NOT NULL DEFAULT '{}',
    ADD CONSTRAINT projects_contributions_is_array CHECK (jsonb_typeof(contributions) = 'array');
