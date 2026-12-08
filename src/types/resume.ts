// server/src/resume.rs 의 Rust 타입과 1:1로 대응합니다.

export interface Link {
  label: string;
  url: string;
}

export interface Basics {
  name: string;
  title: string;
  email: string;
  phone?: string;
  location?: string;
  summary: string;
  /** 프로필 사진 경로 (예: "/profile.jpg", public/에 파일을 둔다) */
  photo?: string;
  links: Link[];
}

export interface Competency {
  area: string;
  description: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Experience {
  company: string;
  role: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM", 없으면 재직 중 */
  end?: string;
  /** 회사 단위 요약 */
  highlights: string[];
  tech: string[];
  /** 이 회사에서 수행한 프로젝트 */
  projects: Project[];
}

export interface Project {
  name: string;
  /** 고객사(발주처) */
  client?: string;
  /** "YYYY-MM" */
  start?: string;
  /** "YYYY-MM", 없으면 진행 중 */
  end?: string;
  /** 담당 영역 */
  role?: string;
  description?: string;
  highlights: string[];
  tech: string[];
  link?: string;
  /** 기여도(본인 커밋 비중) */
  contributions: Contribution[];
  /** 스크린샷 경로 (public/ 기준) */
  images: string[];
}

/** 프로젝트 기여도 한 항목. percentMax가 있으면 범위(예: 27~47%) */
export interface Contribution {
  /** 범위가 여러 개일 때의 구분 (예: "중3") */
  scope?: string;
  /** 0~100 */
  percent: number;
  percentMax?: number;
}

export interface Education {
  school: string;
  degree: string;
  start: string;
  end?: string;
}

export interface Resume {
  basics: Basics;
  competencies: Competency[];
  skills: SkillGroup[];
  experience: Experience[];
  /** 회사와 무관한 개인 프로젝트 */
  projects: Project[];
  education: Education[];
}
