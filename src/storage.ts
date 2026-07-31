import { STORAGE_PREFIX } from './config';
import { clampGoal, DEFAULT_GOAL_CUPS, type Logs } from './core/water';

export interface AppState {
  goalCups: number;
  weightKg: number | null;
  logs: Logs;
}

const KEY = `${STORAGE_PREFIX}state.v1`;

export function defaultState(): AppState {
  return { goalCups: DEFAULT_GOAL_CUPS, weightKg: null, logs: {} };
}

/** 손상 JSON·구버전 스키마에도 크래시 없이 기본값으로 복구한다. */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return defaultState();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return defaultState();
    const p = parsed as Partial<AppState>;
    const logs: Logs = {};
    if (typeof p.logs === 'object' && p.logs !== null) {
      for (const [k, v] of Object.entries(p.logs)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
          logs[k] = Math.min(99, Math.floor(v));
        }
      }
    }
    const weightKg =
      typeof p.weightKg === 'number' && Number.isFinite(p.weightKg) && p.weightKg > 0 && p.weightKg <= 400
        ? p.weightKg
        : null;
    return { goalCups: clampGoal(typeof p.goalCups === 'number' ? p.goalCups : DEFAULT_GOAL_CUPS), weightKg, logs };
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
