/** 'YYYY-MM' → 'YYYY.MM' */
export const formatYm = (ym: string) => ym.replace('-', '.');

/** 기간 표시. end가 없으면 '현재' */
export const period = (start: string, end?: string) => `${formatYm(start)} – ${end ? formatYm(end) : '현재'}`;
