//! Vercel 함수: GET /api/resume
//!
//! 로직은 로컬 서버와 같은 `portfolio::api_router`를 쓴다. DATABASE_URL은 Vercel 프로젝트의
//! Environment Variables에서 주입되고, DB가 응답하지 않으면 빌드 시 내장된 resume.json으로 응답한다.
//! Fluid compute에서는 인스턴스가 재사용되므로 커넥션 풀과 장애 쿨다운 상태도 요청 간에 유지된다.

use std::sync::Arc;

use portfolio::{
    api_router, database_url, db, get_resume, init_tracing,
    source::{Fallback, ResumeSource},
};
use tower::ServiceBuilder;
use vercel_runtime::{Error, axum::VercelLayer};

#[tokio::main]
async fn main() -> Result<(), Error> {
    init_tracing();

    // 서버리스 인스턴스는 여러 개 뜰 수 있으므로 인스턴스당 커넥션은 최소로
    let pool = database_url().map(|url| db::lazy_pool(&url, 2)).transpose()?;
    if pool.is_none() {
        tracing::warn!("DATABASE_URL 미설정: 내장 resume.json만 사용합니다");
    }
    let source = Arc::new(ResumeSource::new(pool, Fallback::Embedded));

    // 이 함수는 /api/resume에만 매핑되므로, 경로가 어떻게 전달되든 이력서를 응답한다
    let router = api_router().fallback(get_resume).with_state(source);

    let app = ServiceBuilder::new().layer(VercelLayer::new()).service(router);
    vercel_runtime::run(app).await
}
