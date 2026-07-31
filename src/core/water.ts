/**
 * 물 챌린지 핵심 로직 — 순수 함수만. UI/스토리지 의존 없음.
 * 날짜 경계는 기기 로컬 자정 기준. 날짜가 바뀌면 그날 잔 수는 0부터 시작하고
 * 과거 기록(logs)은 그대로 보존된다.
 */

/** 기본 하루 목표 잔 수 (8잔 = 2L) */
export const DEFAULT_GOAL_CUPS = 8;
/** 한 잔 용량(ml) */
export const CUP_ML = 250;
/** 체중 기반 권장 수분량 계수 (ml/kg) */
export const ML_PER_KG = 30;
/** 목표 잔 수 허용 범위 */
export const MIN_GOAL_CUPS = 1;
export const MAX_GOAL_CUPS = 20;

/** 날짜키('YYYY-MM-DD') → 하루 마신 잔 수 */
export type Logs = Record<string, number>;

/** 로컬 자정 기준 날짜키. */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 날짜키 하루 전. 월/년 경계는 Date에 위임. */
export function prevDateKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

/** 체중(kg) → 권장 잔 수. 체중×30ml를 잔 단위로 올림. 잘못된 입력이면 null. */
export function recommendedCups(weightKg: number): number | null {
  if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 400) return null;
  const cups = Math.ceil((weightKg * ML_PER_KG) / CUP_ML);
  return clampGoal(cups);
}

export function clampGoal(cups: number): number {
  if (!Number.isFinite(cups)) return DEFAULT_GOAL_CUPS;
  return Math.min(MAX_GOAL_CUPS, Math.max(MIN_GOAL_CUPS, Math.round(cups)));
}

export function cupsOf(logs: Logs, key: string): number {
  const v = logs[key];
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** 한 잔 추가한 새 logs (원본 불변). 하루 최대 99잔. */
export function addCup(logs: Logs, key: string): Logs {
  return { ...logs, [key]: Math.min(99, cupsOf(logs, key) + 1) };
}

/** 한 잔 취소. 0이면 그대로. */
export function removeCup(logs: Logs, key: string): Logs {
  const cur = cupsOf(logs, key);
  if (cur <= 0) return logs;
  return { ...logs, [key]: cur - 1 };
}

export function isAchieved(logs: Logs, key: string, goal: number): boolean {
  return cupsOf(logs, key) >= goal;
}

/**
 * 연속 달성 스트릭.
 * 오늘 달성했으면 오늘 포함, 아직이면(하루가 안 끝났으므로) 어제까지의 연속으로 계산.
 * 즉 어제까지 이어왔다면 오늘 낮 동안 스트릭이 끊긴 것으로 보이지 않는다.
 */
export function streak(logs: Logs, goal: number, todayKey: string): number {
  let k = isAchieved(logs, todayKey, goal) ? todayKey : prevDateKey(todayKey);
  let count = 0;
  while (isAchieved(logs, k, goal)) {
    count++;
    k = prevDateKey(k);
    if (count > 3660) break; // 방어적 상한 (10년)
  }
  return count;
}

export type DayStatus = 'achieved' | 'partial' | 'none';

/** 해당 월(1~12)의 일자별 상태 배열 (index 0 = 1일). */
export function monthStatuses(logs: Logs, goal: number, year: number, month: number): DayStatus[] {
  const days = new Date(year, month, 0).getDate();
  const out: DayStatus[] = [];
  for (let d = 1; d <= days; d++) {
    const key = dateKey(new Date(year, month - 1, d));
    const c = cupsOf(logs, key);
    out.push(c >= goal ? 'achieved' : c > 0 ? 'partial' : 'none');
  }
  return out;
}

/** 이번 달 달성 일수 */
export function monthAchievedCount(logs: Logs, goal: number, year: number, month: number): number {
  return monthStatuses(logs, goal, year, month).filter((s) => s === 'achieved').length;
}

/** 게이지 채움 비율 0~1 */
export function fillRatio(cups: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(1, Math.max(0, cups / goal));
}
