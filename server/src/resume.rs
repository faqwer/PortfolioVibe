//! 이력서 데이터 모델. `src/types/resume.ts`와 필드가 1:1로 대응합니다.
//! DB 조회 결과도 `FromRow`로 이 타입에 바로 매핑합니다 (컬럼명은 SQL에서 alias로 맞춤).

use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Resume {
    pub basics: Basics,
    /// 핵심 역량 (0002 마이그레이션에서 추가)
    #[serde(default)]
    pub competencies: Vec<Competency>,
    pub skills: Vec<SkillGroup>,
    pub experience: Vec<Experience>,
    pub projects: Vec<Project>,
    pub education: Vec<Education>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Basics {
    pub name: String,
    pub title: String,
    pub email: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub phone: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub location: Option<String>,
    pub summary: String,
    /// profile_links 테이블에서 따로 조회
    #[serde(default)]
    #[sqlx(skip)]
    pub links: Vec<Link>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Link {
    pub label: String,
    pub url: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Competency {
    pub area: String,
    pub description: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct SkillGroup {
    pub category: String,
    pub items: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Experience {
    pub company: String,
    pub role: String,
    /// "YYYY-MM"
    pub start: String,
    /// "YYYY-MM", 없으면 재직 중
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub end: Option<String>,
    #[serde(default)]
    pub highlights: Vec<String>,
    #[serde(default)]
    pub tech: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Project {
    pub name: String,
    /// 고객사(발주처)
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub client: Option<String>,
    /// "YYYY-MM"
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub start: Option<String>,
    /// "YYYY-MM", 없으면 진행 중
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub end: Option<String>,
    /// 담당 영역
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub role: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
    #[serde(default)]
    pub highlights: Vec<String>,
    #[serde(default)]
    pub tech: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub link: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Education {
    pub school: String,
    pub degree: String,
    pub start: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub end: Option<String>,
}
