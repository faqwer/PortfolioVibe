//! Supabase(Postgres) 접근. 조회 실패 시의 대체 경로는 `source.rs`가 담당합니다.

use std::time::Duration;

use anyhow::{Context, Result};
use sqlx::{PgPool, postgres::PgPoolOptions};

use crate::resume::{Basics, Competency, Education, Experience, Link, Project, Resume, SkillGroup};

/// 조회 시 소속 경력을 함께 읽기 위한 행 타입
#[derive(sqlx::FromRow)]
struct ExperienceRow {
    id: i32,
    #[sqlx(flatten)]
    experience: Experience,
}

#[derive(sqlx::FromRow)]
struct ProjectRow {
    experience_id: Option<i32>,
    #[sqlx(flatten)]
    project: Project,
}

pub static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("./server/migrations");

/// 서버 시작을 막지 않도록 지연 연결합니다. 실제 연결은 첫 조회 때 일어납니다.
pub fn lazy_pool(database_url: &str, max_connections: u32) -> Result<PgPool> {
    PgPoolOptions::new()
        .max_connections(max_connections)
        .acquire_timeout(Duration::from_secs(3))
        .connect_lazy(database_url)
        .context("invalid DATABASE_URL")
}

pub async fn fetch_resume(pool: &PgPool) -> Result<Resume> {
    let (basics, links, competencies, skills, experience, projects, education) = tokio::try_join!(
        sqlx::query_as::<_, Basics>(
            "SELECT name, title, email, phone, location, summary, photo FROM resume.profile WHERE id = 1",
        )
        .fetch_optional(pool),
        sqlx::query_as::<_, Link>("SELECT label, url FROM resume.profile_links ORDER BY sort_order")
            .fetch_all(pool),
        sqlx::query_as::<_, Competency>(
            "SELECT area, description FROM resume.competencies ORDER BY sort_order",
        )
        .fetch_all(pool),
        sqlx::query_as::<_, SkillGroup>(
            "SELECT category, items FROM resume.skill_groups ORDER BY sort_order",
        )
        .fetch_all(pool),
        sqlx::query_as::<_, ExperienceRow>(
            r#"SELECT id, company, role, start_ym AS start, end_ym AS "end", highlights, tech
               FROM resume.experiences ORDER BY sort_order"#,
        )
        .fetch_all(pool),
        sqlx::query_as::<_, ProjectRow>(
            r#"SELECT experience_id, name, client, start_ym AS start, end_ym AS "end", role,
                      description, highlights, tech, link, contributions, images
               FROM resume.projects ORDER BY sort_order"#,
        )
        .fetch_all(pool),
        sqlx::query_as::<_, Education>(
            r#"SELECT school, degree, start_ym AS start, end_ym AS "end"
               FROM resume.education ORDER BY sort_order"#,
        )
        .fetch_all(pool),
    )?;

    // 시드 전의 빈 DB는 실패로 취급해 JSON으로 대체되게 한다
    let mut basics = basics.context("resume.profile is empty (run `npm run seed`)")?;
    basics.links = links;

    // 프로젝트를 소속 경력에 나눠 담고, 소속이 없으면 개인 프로젝트로
    let mut experience = experience;
    let mut personal = Vec::new();
    for row in projects {
        match row
            .experience_id
            .and_then(|id| experience.iter_mut().find(|e| e.id == id))
        {
            Some(e) => e.experience.projects.push(row.project),
            None => personal.push(row.project),
        }
    }
    let experience = experience.into_iter().map(|e| e.experience).collect();
    let projects = personal;

    Ok(Resume { basics, competencies, skills, experience, projects, education })
}

/// 마이그레이션을 적용하고, DB의 이력서 데이터를 `resume`으로 통째로 교체합니다.
pub async fn seed(pool: &PgPool, resume: &Resume) -> Result<()> {
    MIGRATOR.run(pool).await.context("migration failed")?;

    let mut tx = pool.begin().await?;

    sqlx::query(
        "TRUNCATE resume.profile, resume.profile_links, resume.competencies, resume.skill_groups,
                  resume.experiences, resume.projects, resume.education RESTART IDENTITY",
    )
    .execute(&mut *tx)
    .await?;

    let b = &resume.basics;
    sqlx::query(
        "INSERT INTO resume.profile (id, name, title, email, phone, location, summary, photo)
         VALUES (1, $1, $2, $3, $4, $5, $6, $7)",
    )
    .bind(&b.name)
    .bind(&b.title)
    .bind(&b.email)
    .bind(&b.phone)
    .bind(&b.location)
    .bind(&b.summary)
    .bind(&b.photo)
    .execute(&mut *tx)
    .await?;

    for (i, l) in b.links.iter().enumerate() {
        sqlx::query("INSERT INTO resume.profile_links (label, url, sort_order) VALUES ($1, $2, $3)")
            .bind(&l.label)
            .bind(&l.url)
            .bind(i as i32)
            .execute(&mut *tx)
            .await?;
    }

    for (i, c) in resume.competencies.iter().enumerate() {
        sqlx::query("INSERT INTO resume.competencies (area, description, sort_order) VALUES ($1, $2, $3)")
            .bind(&c.area)
            .bind(&c.description)
            .bind(i as i32)
            .execute(&mut *tx)
            .await?;
    }

    for (i, g) in resume.skills.iter().enumerate() {
        sqlx::query("INSERT INTO resume.skill_groups (category, items, sort_order) VALUES ($1, $2, $3)")
            .bind(&g.category)
            .bind(&g.items)
            .bind(i as i32)
            .execute(&mut *tx)
            .await?;
    }

    for (i, e) in resume.experience.iter().enumerate() {
        let experience_id: i32 = sqlx::query_scalar(
            "INSERT INTO resume.experiences
               (company, role, start_ym, end_ym, highlights, tech, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id",
        )
        .bind(&e.company)
        .bind(&e.role)
        .bind(&e.start)
        .bind(&e.end)
        .bind(&e.highlights)
        .bind(&e.tech)
        .bind(i as i32)
        .fetch_one(&mut *tx)
        .await?;

        for (j, p) in e.projects.iter().enumerate() {
            insert_project(&mut tx, Some(experience_id), j, p).await?;
        }
    }

    for (i, p) in resume.projects.iter().enumerate() {
        insert_project(&mut tx, None, i, p).await?;
    }

    for (i, ed) in resume.education.iter().enumerate() {
        sqlx::query(
            "INSERT INTO resume.education (school, degree, start_ym, end_ym, sort_order)
             VALUES ($1, $2, $3, $4, $5)",
        )
        .bind(&ed.school)
        .bind(&ed.degree)
        .bind(&ed.start)
        .bind(&ed.end)
        .bind(i as i32)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    Ok(())
}

async fn insert_project(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    experience_id: Option<i32>,
    sort_order: usize,
    p: &Project,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO resume.projects
           (experience_id, name, client, start_ym, end_ym, role, description,
            highlights, tech, link, contributions, images, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)",
    )
    .bind(experience_id)
    .bind(&p.name)
    .bind(&p.client)
    .bind(&p.start)
    .bind(&p.end)
    .bind(&p.role)
    .bind(&p.description)
    .bind(&p.highlights)
    .bind(&p.tech)
    .bind(&p.link)
    .bind(sqlx::types::Json(&p.contributions))
    .bind(&p.images)
    .bind(sort_order as i32)
    .execute(&mut **tx)
    .await?;
    Ok(())
}
