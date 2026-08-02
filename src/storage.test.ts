import { describe, expect, it } from 'vitest';
import { importState } from './storage';
import { streak } from './core/water';

describe('importState — 백업 복원 방어', () => {
  it('물 챌린지 백업은 그대로 복원된다', () => {
    const s = importState(
      JSON.stringify({ app: 'water-check', goalCups: 8, weightKg: 60, logs: { '2026-08-01': 8 } })
    )!;
    expect(s.logs['2026-08-01']).toBe(8);
    expect(s.goalCups).toBe(8);
    expect(s.weightKg).toBe(60);
  });
  it('다른 앱 백업·엉뚱한 JSON은 거부한다 (기록을 빈 값으로 덮어쓰지 않게)', () => {
    expect(importState(JSON.stringify({ app: 'weight-note', entries: [] }))).toBeNull();
    expect(importState('{"a":1}')).toBeNull();
    expect(importState('[]')).toBeNull();
    expect(importState('그냥 텍스트')).toBeNull();
    expect(importState('null')).toBeNull();
  });
  it('날짜별 목표가 없던 예전 데이터는 저장된 목표로 채워 스트릭이 소급 취소되지 않는다', () => {
    const s = importState(
      JSON.stringify({ goalCups: 8, logs: { '2026-08-01': 8, '2026-08-02': 8 } })
    )!;
    expect(s.dayGoals['2026-08-01']).toBe(8);
    // 목표를 12로 올려도 지난 이틀 달성은 유지
    expect(streak(s.logs, 12, '2026-08-02', s.dayGoals)).toBe(2);
  });
});
