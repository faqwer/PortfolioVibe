//! 로컬 서버(`bin/server.rs`)와 Vercel 함수(`api/resume.rs`)가 공유하는 로직.

pub mod db;
pub mod resume;
pub mod source;

use std::sync::Arc;

use axum::{
    Json, Router,
    extract::State,
    http::{HeaderName, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    routing::get,
};

use source::ResumeSource;

/// 응답이 DB에서 왔는지 resume.json에서 왔는지 알려주는 헤더 (db | file)
pub const SOURCE_HEADER: HeaderName = HeaderName::from_static("x-resume-source");

pub async fn get_resume(State(source): State<Arc<ResumeSource>>) -> Response {
    match source.load().await {
        Ok((resume, from)) => {
            let mut res = Json(resume).into_response();
            res.headers_mut()
                .insert(SOURCE_HEADER, HeaderValue::from_static(from.as_str()));
            res
        }
        Err(err) => {
            tracing::error!("{err:#}");
            (StatusCode::INTERNAL_SERVER_ERROR, "resume data unavailable").into_response()
        }
    }
}

async fn health() -> &'static str {
    "ok"
}

/// `/api/*` 라우트. 상태(`ResumeSource`)는 호출하는 쪽에서 `with_state`로 넣는다.
pub fn api_router() -> Router<Arc<ResumeSource>> {
    Router::new()
        .route("/api/health", get(health))
        .route("/api/resume", get(get_resume))
}

/// 비어 있지 않은 DATABASE_URL
pub fn database_url() -> Option<String> {
    std::env::var("DATABASE_URL").ok().filter(|s| !s.trim().is_empty())
}

pub fn init_tracing() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "portfolio=info,server=info,resume=info,tower_http=info".into()),
        )
        .init();
}
