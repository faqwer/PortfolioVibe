//! 로컬 개발 서버.
//!
//! - `cargo run --bin server`        : API + dist/ 정적 서빙 (:8080)
//! - `cargo run --bin server -- seed`: 마이그레이션 적용 후 resume.json → DB

use std::{
    net::{IpAddr, Ipv4Addr, SocketAddr},
    path::PathBuf,
    sync::Arc,
};

use anyhow::{Context, Result};
use portfolio::{
    api_router, database_url, db, init_tracing,
    source::{self, Fallback, ResumeSource},
};
use tower_http::{
    cors::CorsLayer,
    services::{ServeDir, ServeFile},
    trace::TraceLayer,
};

struct Config {
    database_url: Option<String>,
    resume_path: PathBuf,
    dist_dir: PathBuf,
    host: IpAddr,
    port: u16,
}

impl Config {
    fn from_env() -> Self {
        let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        let path_var = |key: &str, default: &str| {
            std::env::var(key).map(PathBuf::from).unwrap_or_else(|_| manifest_dir.join(default))
        };
        Self {
            database_url: database_url(),
            resume_path: path_var("RESUME_PATH", "server/data/resume.json"),
            dist_dir: path_var("DIST_DIR", "dist"),
            host: std::env::var("HOST")
                .ok()
                .and_then(|h| h.parse().ok())
                .unwrap_or(IpAddr::V4(Ipv4Addr::LOCALHOST)),
            port: std::env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(8080),
        }
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    // 로컬 개발용 .env (현재 디렉터리부터 상위로 탐색). 배포 환경에서는 플랫폼의 환경 변수를 쓴다.
    let _ = dotenvy::dotenv();
    init_tracing();

    let config = Config::from_env();
    match std::env::args().nth(1).as_deref() {
        Some("seed") => seed(&config).await,
        None | Some("serve") => serve(config).await,
        Some(other) => anyhow::bail!("unknown command `{other}` (use `serve` or `seed`)"),
    }
}

async fn seed(config: &Config) -> Result<()> {
    let url = config.database_url.as_deref().context("DATABASE_URL is not set")?;
    let resume = source::read_file(&config.resume_path).await?;
    let pool = sqlx::postgres::PgPoolOptions::new()
        .max_connections(1)
        .connect(url)
        .await
        .context("failed to connect to database")?;
    db::seed(&pool, &resume).await?;
    tracing::info!("seeded database from {}", config.resume_path.display());
    Ok(())
}

async fn serve(config: Config) -> Result<()> {
    let pool = match &config.database_url {
        Some(url) => Some(db::lazy_pool(url, 5)?),
        None => {
            tracing::warn!("DATABASE_URL 미설정: resume.json만 사용합니다");
            None
        }
    };
    let source = Arc::new(ResumeSource::new(pool, Fallback::File(config.resume_path.clone())));

    // /api 외의 경로는 빌드된 React 앱으로 (SPA fallback 포함)
    let spa = ServeDir::new(&config.dist_dir)
        .fallback(ServeFile::new(config.dist_dir.join("index.html")));

    let app = api_router()
        .with_state(source)
        .fallback_service(spa)
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http());

    let addr = SocketAddr::new(config.host, config.port);
    let listener = tokio::net::TcpListener::bind(addr).await.context("failed to bind")?;
    tracing::info!("listening on http://{addr}");
    axum::serve(listener, app).await?;
    Ok(())
}
