-- 이력서 스키마.
-- Supabase는 public 스키마를 PostgREST(anon 키)로 노출하므로, 별도 스키마에 두고 RLS도 켠다.
-- Rust 서버는 테이블 소유자(postgres)로 접속하므로 RLS의 영향을 받지 않는다.

CREATE SCHEMA IF NOT EXISTS resume;

-- 기본 정보: 항상 한 행(id = 1)
CREATE TABLE resume.profile (
    id       smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name     text NOT NULL,
    title    text NOT NULL,
    email    text NOT NULL,
    phone    text,
    location text,
    summary  text NOT NULL
);

CREATE TABLE resume.profile_links (
    id         serial PRIMARY KEY,
    label      text NOT NULL,
    url        text NOT NULL,
    sort_order int  NOT NULL
);

CREATE TABLE resume.skill_groups (
    id         serial PRIMARY KEY,
    category   text   NOT NULL,
    items      text[] NOT NULL DEFAULT '{}',
    sort_order int    NOT NULL
);

-- 날짜는 'YYYY-MM' 문자열. end_ym이 NULL이면 재직/진행 중
CREATE TABLE resume.experiences (
    id         serial PRIMARY KEY,
    company    text   NOT NULL,
    role       text   NOT NULL,
    start_ym   text   NOT NULL CHECK (start_ym ~ '^\d{4}-\d{2}$'),
    end_ym     text            CHECK (end_ym ~ '^\d{4}-\d{2}$'),
    highlights text[] NOT NULL DEFAULT '{}',
    tech       text[] NOT NULL DEFAULT '{}',
    sort_order int    NOT NULL
);

CREATE TABLE resume.projects (
    id          serial PRIMARY KEY,
    name        text   NOT NULL,
    description text   NOT NULL,
    highlights  text[] NOT NULL DEFAULT '{}',
    tech        text[] NOT NULL DEFAULT '{}',
    link        text,
    sort_order  int    NOT NULL
);

CREATE TABLE resume.education (
    id         serial PRIMARY KEY,
    school     text NOT NULL,
    degree     text NOT NULL,
    start_ym   text NOT NULL CHECK (start_ym ~ '^\d{4}-\d{2}$'),
    end_ym     text          CHECK (end_ym ~ '^\d{4}-\d{2}$'),
    sort_order int  NOT NULL
);

ALTER TABLE resume.profile       ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume.profile_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume.skill_groups  ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume.experiences   ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume.projects      ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume.education     ENABLE ROW LEVEL SECURITY;
