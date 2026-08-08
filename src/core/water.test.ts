import { describe, expect, it } from 'vitest';
import {
  addCup,
  clampGoal,
  cupsOf,
  dateKey,
  DEFAULT_GOAL_CUPS,
  fillRatio,
  isAchieved,
  monthAchievedCount,
  monthStatuses,
  prevDateKey,
  recommendedCups,
  removeCup,
  lastNDays,
  progressPercent,
  setCups,
  streak,
  weekStats,
  deltaVsYesterday,
} from './water';

describe('dateKey / prevDateKey — 자정·월·년 경계', () => {
  it('자정 직전과 직후는 다른 날짜키다', () => {
    const before = new Date(2026, 7, 1, 23, 59, 59);
    const after = new Date(2026, 7, 2, 0, 0, 0);
    expect(dateKey(before)).toBe('2026-08-01');
    expect(dateKey(after)).toBe('2026-08-02');
  });
  it('월 경계: 8월 1일의 전날은 7월 31일', () => {
    expect(prevDateKey('2026-08-01')).toBe('2026-07-31');
  });
  it('년 경계: 1월 1일의 전날은 작년 12월 31일', () => {
    expect(prevDateKey('2026-01-01')).toBe('2025-12-31');
  });
  it('윤년: 3월 1일의 전날은 2월 29일 (2028)', () => {
    expect(prevDateKey('2028-03-01')).toBe('2028-02-29');
  });
});

describe('addCup / removeCup — 기록', () => {
  it('탭 한 번에 한 잔씩 늘고 원본은 불변', () => {
    const logs = {};
    const next = addCup(logs, '2026-08-01');
    expect(cupsOf(next, '2026-08-01')).toBe(1);
    expect(cupsOf(logs, '2026-08-01')).toBe(0);
  });
  it('removeCup은 0 아래로 내려가지 않는다', () => {
    expect(cupsOf(removeCup({}, '2026-08-01'), '2026-08-01')).toBe(0);
    const two = addCup(addCup({}, '2026-08-01'), '2026-08-01');
    expect(cupsOf(removeCup(two, '2026-08-01'), '2026-08-01')).toBe(1);
  });
  it('날짜가 바뀌면 새 날은 0부터, 전날 기록은 보존', () => {
    let logs = addCup({}, '2026-08-01');
    logs = addCup(logs, '2026-08-02');
    expect(cupsOf(logs, '2026-08-01')).toBe(1);
    expect(cupsOf(logs, '2026-08-02')).toBe(1);
  });
  it('손상 값(문자열/NaN/음수)은 0으로 취급', () => {
    const bad = { a: NaN, b: -3, c: 'x' } as unknown as Record<string, number>;
    expect(cupsOf(bad, 'a')).toBe(0);
    expect(cupsOf(bad, 'b')).toBe(0);
    expect(cupsOf(bad, 'c')).toBe(0);
    expect(cupsOf(addCup(bad, 'a'), 'a')).toBe(1);
  });
});

describe('recommendedCups — 체중 기반 권장량', () => {
  it('60kg → 1800ml → 8잔(올림)', () => {
    expect(recommendedCups(60)).toBe(Math.ceil((60 * 30) / 250)); // 7.2 → 8
    expect(recommendedCups(60)).toBe(8);
  });
  it('경계: 정확히 나누어떨어지면 올림 없음 (50kg=1500ml=6잔)', () => {
    expect(recommendedCups(50)).toBe(6);
  });
  it('비정상 입력은 null', () => {
    expect(recommendedCups(0)).toBeNull();
    expect(recommendedCups(-5)).toBeNull();
    expect(recommendedCups(NaN)).toBeNull();
    expect(recommendedCups(401)).toBeNull();
  });
  it('초고체중도 상한(20잔)으로 클램프', () => {
    expect(recommendedCups(300)).toBe(20);
  });
});

describe('clampGoal', () => {
  it('범위 밖·NaN 방어', () => {
    expect(clampGoal(0)).toBe(1);
    expect(clampGoal(25)).toBe(20);
    expect(clampGoal(NaN)).toBe(DEFAULT_GOAL_CUPS);
  });
});

describe('streak — 연속 달성', () => {
  const goal = 2;
  const day = (n: number) => `2026-08-${String(n).padStart(2, '0')}`;
  it('오늘 달성 시 오늘 포함해 연속 계산', () => {
    const logs = { [day(1)]: 2, [day(2)]: 2, [day(3)]: 2 };
    expect(streak(logs, goal, day(3))).toBe(3);
  });
  it('오늘 미달성이어도 어제까지의 스트릭은 유지된 것으로 본다', () => {
    const logs = { [day(1)]: 2, [day(2)]: 2, [day(3)]: 1 };
    expect(streak(logs, goal, day(3))).toBe(2);
  });
  it('중간 하루 미달성이면 스트릭이 끊긴다', () => {
    const logs = { [day(1)]: 2, [day(2)]: 1, [day(3)]: 2 };
    expect(streak(logs, goal, day(3))).toBe(1);
  });
  it('기록 없으면 0', () => {
    expect(streak({}, goal, day(3))).toBe(0);
  });
  it('월 경계를 넘어도 이어진다 (7/31 → 8/1)', () => {
    const logs = { '2026-07-31': 2, '2026-08-01': 2 };
    expect(streak(logs, goal, '2026-08-01')).toBe(2);
  });
});

describe('monthStatuses / monthAchievedCount', () => {
  it('달성/부분/없음 상태와 달성 일수', () => {
    const logs = { '2026-08-01': 8, '2026-08-02': 3 };
    const st = monthStatuses(logs, 8, 2026, 8);
    expect(st.length).toBe(31);
    expect(st[0]).toBe('achieved');
    expect(st[1]).toBe('partial');
    expect(st[2]).toBe('none');
    expect(monthAchievedCount(logs, 8, 2026, 8)).toBe(1);
  });
  it('2월 일수 계산 (2026년 28일)', () => {
    expect(monthStatuses({}, 8, 2026, 2).length).toBe(28);
  });
});

describe('fillRatio / isAchieved', () => {
  it('게이지는 0~1로 클램프', () => {
    expect(fillRatio(4, 8)).toBe(0.5);
    expect(fillRatio(12, 8)).toBe(1);
    expect(fillRatio(0, 8)).toBe(0);
    expect(fillRatio(3, 0)).toBe(0);
  });
  it('목표 도달 판정', () => {
    expect(isAchieved({ k: 8 }, 'k', 8)).toBe(true);
    expect(isAchieved({ k: 7 }, 'k', 8)).toBe(false);
  });
});

describe('goalFor / streak — 목표를 바꿔도 과거 달성은 유지', () => {
  const day = (n: number) => `2026-08-${String(n).padStart(2, '0')}`;
  it('기록 당시 목표가 남아 있으면 현재 목표가 아니라 그 값으로 판정한다', () => {
    const logs = { [day(1)]: 8, [day(2)]: 8, [day(3)]: 8 };
    const goals = { [day(1)]: 8, [day(2)]: 8, [day(3)]: 8 };
    // 목표를 8 → 12로 올려도 과거 3일 스트릭은 그대로
    expect(streak(logs, 12, day(3), goals)).toBe(3);
    // 기록 당시 목표가 없으면(구버전 데이터) 현재 목표로 판정
    expect(streak(logs, 12, day(3))).toBe(0);
  });
  it('달력 상태도 그날 목표 기준으로 계산된다', () => {
    const logs = { '2026-08-01': 8 };
    const goals = { '2026-08-01': 8 };
    expect(monthStatuses(logs, 12, 2026, 8, goals)[0]).toBe('achieved');
    expect(monthStatuses(logs, 12, 2026, 8)[0]).toBe('partial');
  });
});

describe('setCups — 지난 기록 수정·삭제', () => {
  it('값을 바꾸고 0이면 기록을 지운다', () => {
    const logs = { '2026-08-01': 5 };
    expect(setCups(logs, '2026-08-01', 3)['2026-08-01']).toBe(3);
    expect('2026-08-01' in setCups(logs, '2026-08-01', 0)).toBe(false);
    expect(setCups(logs, '2026-08-01', -2)['2026-08-01']).toBeUndefined();
    expect(setCups(logs, '2026-08-01', 999)['2026-08-01']).toBe(99);
  });
});

describe('weekStats / deltaVsYesterday / progressPercent', () => {
  it('최근 7일은 오늘로 끝나고 달성일·평균을 센다', () => {
    const logs = { '2026-08-02': 8, '2026-08-01': 4 };
    const w = weekStats(logs, 8, '2026-08-02');
    expect(w.keys.length).toBe(7);
    expect(w.keys[6]).toBe('2026-08-02');
    expect(w.keys[0]).toBe('2026-07-27');
    expect(w.achievedDays).toBe(1);
    expect(w.avgCups).toBe(Math.round((12 / 7) * 10) / 10);
    expect(w.ratePercent).toBe(Math.round((1 / 7) * 100));
  });
  it('어제 대비 증감과 달성률', () => {
    const logs = { '2026-08-02': 6, '2026-08-01': 4 };
    expect(deltaVsYesterday(logs, '2026-08-02')).toBe(2);
    expect(deltaVsYesterday({}, '2026-08-02')).toBe(0);
    expect(progressPercent(4, 8)).toBe(50);
    expect(progressPercent(20, 8)).toBe(100);
  });
  it('lastNDays는 월 경계를 넘어 이어진다', () => {
    expect(lastNDays('2026-08-01', 3)).toEqual(['2026-07-30', '2026-07-31', '2026-08-01']);
  });
});

import { summarizeLogs, weekdayOf } from './water';

describe('summarizeLogs', () => {
  it('빈 기록이면 0으로 요약한다', () => {
    const s = summarizeLogs({}, 8);
    expect(s.recordedDays).toBe(0);
    expect(s.totalCups).toBe(0);
    expect(s.bestStreak).toBe(0);
    expect(s.bestDay).toBeNull();
    expect(s.weekdays).toHaveLength(7);
  });

  it('누적 잔 수와 용량, 최다 기록일을 낸다', () => {
    const s = summarizeLogs({ '2026-08-01': 3, '2026-08-02': 9, '2026-08-04': 0 }, 8);
    expect(s.recordedDays).toBe(2);
    expect(s.totalCups).toBe(12);
    expect(s.totalMl).toBe(12 * 250);
    expect(s.bestDay).toEqual({ key: '2026-08-02', cups: 9 });
  });

  it('끊긴 구간을 넘어 가장 긴 연속 달성을 찾는다', () => {
    const logs = {
      '2026-07-01': 8,
      '2026-07-02': 8,
      '2026-07-04': 8,
      '2026-07-05': 8,
      '2026-07-06': 8,
    };
    expect(summarizeLogs(logs, 8).bestStreak).toBe(3);
  });

  it('달 경계를 넘는 연속 달성도 이어서 센다', () => {
    const logs = { '2026-07-30': 8, '2026-07-31': 8, '2026-08-01': 8 };
    expect(summarizeLogs(logs, 8).bestStreak).toBe(3);
  });

  it('요일별 평균은 기록이 있는 날만 나눈다', () => {
    // 2026-08-03은 월요일
    expect(weekdayOf('2026-08-03')).toBe(1);
    const s = summarizeLogs({ '2026-08-03': 4, '2026-08-10': 6 }, 8);
    const mon = s.weekdays[1];
    expect(mon.days).toBe(2);
    expect(mon.avgCups).toBe(5);
  });
});
