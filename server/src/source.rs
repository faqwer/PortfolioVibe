//! 이력서 데이터 소스: DB 우선, 실패하면 resume.json으로 대체.
//!
//! Supabase 무료 프로젝트가 일시정지되는 등 DB가 응답하지 않을 때도 사이트가 깨지지 않게 합니다.
//! 실패 직후에는 일정 시간(COOLDOWN) DB를 건너뛰어, 매 요청마다 타임아웃을 기다리지 않게 합니다.

use std::{
    path::{Path, PathBuf},
    sync::Mutex,
    time::{Duration, Instant},
};

use anyhow::{Context, Result};
use sqlx::PgPool;

use crate::{db, resume::Resume};

const DB_TIMEOUT: Duration = Duration::from_secs(4);
const COOLDOWN: Duration = Duration::from_secs(60);

#[derive(Clone, Copy, Debug)]
pub enum Source {
    Db,
    File,
}

impl Source {
    pub fn as_str(self) -> &'static str {
        match self {
            Source::Db => "db",
            Source::File => "file",
        }
    }
}

/// 빌드 시점의 server/data/resume.json. 서버리스(Vercel)에서는 파일 배포 여부와 무관하게 이것을 쓴다.
pub const EMBEDDED_RESUME: &str = include_str!("../data/resume.json");

/// DB를 쓸 수 없을 때의 대체 데이터
pub enum Fallback {
    /// 요청마다 파일을 다시 읽음 (로컬 개발: 수정 즉시 반영)
    File(PathBuf),
    /// 바이너리에 내장된 데이터 (배포)
    Embedded,
}

pub struct ResumeSource {
    pool: Option<PgPool>,
    fallback: Fallback,
    last_db_failure: Mutex<Option<Instant>>,
}

impl ResumeSource {
    pub fn new(pool: Option<PgPool>, fallback: Fallback) -> Self {
        Self { pool, fallback, last_db_failure: Mutex::new(None) }
    }

    pub async fn load(&self) -> Result<(Resume, Source)> {
        if let Some(pool) = &self.pool
            && !self.in_cooldown()
        {
            match tokio::time::timeout(DB_TIMEOUT, db::fetch_resume(pool)).await {
                Ok(Ok(resume)) => {
                    *self.last_db_failure.lock().unwrap() = None;
                    return Ok((resume, Source::Db));
                }
                Ok(Err(err)) => tracing::warn!("DB 조회 실패, resume.json으로 대체: {err:#}"),
                Err(_) => tracing::warn!("DB 응답 시간 초과({DB_TIMEOUT:?}), resume.json으로 대체"),
            }
            *self.last_db_failure.lock().unwrap() = Some(Instant::now());
        }

        let resume = match &self.fallback {
            Fallback::File(path) => read_file(path).await?,
            Fallback::Embedded => serde_json::from_str(EMBEDDED_RESUME).context("invalid embedded resume.json")?,
        };
        Ok((resume, Source::File))
    }

    fn in_cooldown(&self) -> bool {
        self.last_db_failure
            .lock()
            .unwrap()
            .is_some_and(|t| t.elapsed() < COOLDOWN)
    }
}

pub async fn read_file(path: &Path) -> Result<Resume> {
    let raw = tokio::fs::read_to_string(path)
        .await
        .with_context(|| format!("failed to read {}", path.display()))?;
    serde_json::from_str(&raw).with_context(|| format!("invalid {}", path.display()))
}
