import { CUP_ML, type WeekStats } from '../core/water';

const DOW = ['일', '월', '화', '수', '목', '금', '토'];

function dowOf(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return DOW[new Date(y, m - 1, d).getDay()];
}

/**
 * 최근 7일 잔 수 막대 그래프. 목표를 채운 날은 진한 색으로 구분한다.
 * 외부 차트 라이브러리 없이 div 높이로만 그린다.
 */
export function WeekBars({ stats, goal }: { stats: WeekStats; goal: number }) {
  const max = Math.max(goal, ...stats.cups, 1);
  return (
    <>
      <div className="wk-bars">
        {stats.cups.map((c, i) => {
          const isToday = i === stats.cups.length - 1;
          const done = c >= goal;
          return (
            <div key={stats.keys[i]} className="wk-col">
              <span className="wk-val">{c > 0 ? c : ''}</span>
              <div className="wk-track">
                <div
                  className={`wk-fill${done ? ' wk-done' : ''}`}
                  style={{ height: `${Math.max(c > 0 ? 6 : 0, (c / max) * 100)}%` }}
                />
              </div>
              <span className={`wk-dow${isToday ? ' wk-today' : ''}`}>{dowOf(stats.keys[i])}</span>
            </div>
          );
        })}
      </div>
      <p className="wk-sum">
        7일 중 {stats.achievedDays}일 달성 · 하루 평균 {stats.avgCups}잔(
        {Math.round(stats.avgCups * CUP_ML).toLocaleString('ko-KR')}ml)
      </p>
    </>
  );
}
