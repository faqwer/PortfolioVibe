mod resume;

use std::{net::SocketAddr, path::PathBuf, sync::Arc};

use axum::{
    Json, Router,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::get,
};
use tower_http::{
    cors::CorsLayer,
    services::{ServeDir, ServeFile},
    trace::TraceLayer,
};

use resume::Resume;

struct AppState {
    resume_path: PathBuf,
}

/// 요청마다 파일을 다시 읽으므로 resume.json을 고치면 서버 재시작 없이 반영됩니다.
async fn get_resume(State(state): State<Arc<AppState>>) -> Response {
    let raw = match tokio::fs::read_to_string(&state.resume_path).await {
        Ok(raw) => raw,
        Err(err) => {
            tracing::error!("failed to read {}: {err}", state.resume_path.display());
            return (StatusCode::INTERNAL_SERVER_ERROR, "resume data not found").into_response();
        }
    };
    match serde_json::from_str::<Resume>(&raw) {
        Ok(resume) => Json(resume).into_response(),
        Err(err) => {
            tracing::error!("invalid resume.json: {err}");
            (StatusCode::INTERNAL_SERVER_ERROR, format!("invalid resume data: {err}")).into_response()
        }
    }
}

async fn health() -> &'static str {
    "ok"
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "server=info,tower_http=info".into()),
        )
        .init();

    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let resume_path = std::env::var("RESUME_PATH")
        .map(PathBuf::from)
        .unwrap_or_else(|_| manifest_dir.join("data/resume.json"));
    let dist_dir = std::env::var("DIST_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| manifest_dir.join("../dist"));
    let port: u16 = std::env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(8080);

    let state = Arc::new(AppState { resume_path });

    let api = Router::new()
        .route("/health", get(health))
        .route("/resume", get(get_resume))
        .with_state(state);

    // /api 외의 경로는 빌드된 React 앱으로 (SPA fallback 포함)
    let spa = ServeDir::new(&dist_dir).fallback(ServeFile::new(dist_dir.join("index.html")));

    let app = Router::new()
        .nest("/api", api)
        .fallback_service(spa)
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http());

    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let listener = tokio::net::TcpListener::bind(addr).await.expect("failed to bind");
    tracing::info!("listening on http://{addr}");
    axum::serve(listener, app).await.expect("server error");
}
