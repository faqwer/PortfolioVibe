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
  highlights: string[];
  tech: string[];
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
  projects: Project[];
  education: Education[];
}
