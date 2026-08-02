import { STORAGE_PREFIX } from './config';
import { clampGoal, DEFAULT_GOAL_CUPS, type DayGoals, type Logs } from './core/water';

export interface AppState {
  goalCups: number;
  weightKg: number | null;
  logs: Logs;
  /** 날짜별 기록 당시 목표 — 목표를 바꿔도 과거 달성이 취소되지 않게 한다 */
  dayGoals: DayGoals;
}

const KEY = `${STORAGE_PREFIX}state.v1`;

export function defaultState(): AppState {
  return { goalCups: DEFAULT_GOAL_CUPS, weightKg: null, logs: {}, dayGoals: {} };
}

function parseState(parsed: unknown): AppState | null {
  if (typeof parsed !== 'object' || parsed === null) return null;
  const p = parsed as Partial<AppState>;
  const logs: Logs = {};
  if (typeof p.logs === 'object' && p.logs !== null) {
    for (const [k, v] of Object.entries(p.logs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        logs[k] = Math.min(99, Math.floor(v));
      }
    }
  }
  const dayGoals: DayGoals = {};
  if (typeof p.dayGoals === 'object' && p.dayGoals !== null) {
    for (const [k, v] of Object.entries(p.dayGoals)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        dayGoals[k] = clampGoal(v);
      }
    }
  }
  const weightKg =
    typeof p.weightKg === 'number' && Number.isFinite(p.weightKg) && p.weightKg > 0 && p.weightKg <= 400
      ? p.weightKg
      : null;
  const goalCups = clampGoal(typeof p.goalCups === 'number' ? p.goalCups : DEFAULT_GOAL_CUPS);
  // 마이그레이션: 날짜별 목표가 없던 예전 데이터는 저장돼 있던 목표를 그날 목표로 본다.
  // 이렇게 해야 기존 사용자가 목표를 올렸을 때 지난 달성 기록이 소급 취소되지 않는다.
  if (Object.keys(dayGoals).length === 0) {
    for (const k of Object.keys(logs)) dayGoals[k] = goalCups;
  }
  return { goalCups, weightKg, logs, dayGoals };
}

/** 손상 JSON·구버전 스키마에도 크래시 없이 기본값으로 복구한다. */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return defaultState();
    return parseState(JSON.parse(raw)) ?? defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장 실패(용량 등)는 조용히 무시 — 앱 동작엔 지장 없음
  }
}

/** 백업 문자열(JSON). 다른 기기에 붙여넣어 복원할 수 있다. */
export function exportState(state: AppState): string {
  return JSON.stringify({ app: 'water-check', version: 1, ...state });
}

/**
 * 백업 문자열 복원. 형식이 맞지 않으면 null.
 * 다른 앱의 백업이나 엉뚱한 JSON을 붙여넣었을 때 빈 기록으로 덮어써 버리지 않도록
 * logs가 실제로 들어 있는지 먼저 확인한다.
 */
export function importState(text: string): AppState | null {
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const logs = (parsed as { logs?: unknown }).logs;
    if (typeof logs !== 'object' || logs === null || Array.isArray(logs)) return null;
    return parseState(parsed);
  } catch {
    return null;
  }
}
