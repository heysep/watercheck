import { useEffect, useMemo, useState } from 'react';
import { AD_GROUP_ID } from './ads/config';
import { bumpInterstitial } from './ads/interstitial';
import { BannerAd } from './ads/BannerAd';
import { BackupPanel } from './components/BackupPanel';
import { CupGauge } from './components/CupGauge';
import { WeekBars } from './components/WeekBars';
import {
  IconArrowDown,
  IconArrowUp,
  IconCalendar,
  IconChart,
  IconDroplet,
  IconFlame,
  IconMinus,
  IconPlus,
  IconScale,
  IconTarget,
  IconUndo,
} from './components/icons';
import {
  addCup,
  clampGoal,
  CUP_ML,
  cupsOf,
  dateKey,
  deltaVsYesterday,
  goalFor,
  isAchieved,
  monthAchievedCount,
  monthStatuses,
  progressPercent,
  recommendedCups,
  removeCup,
  setCups,
  streak,
  weekStats,
} from './core/water';
import { exportState, importState, loadState, saveState, type AppState } from './storage';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [todayKey, setTodayKey] = useState(() => dateKey(new Date()));
  // 저장된 체중이 있으면 미리 채워 둔다 — 열자마자 권장량이 보이게
  const [weightInput, setWeightInput] = useState(() => {
    const w = loadState().weightKg;
    return w === null ? '' : String(w);
  });
  const [editKey, setEditKey] = useState<string | null>(null);

  // 자정 넘김 감지 — 날짜가 바뀌면 오늘 잔 수는 0부터, 기록은 보존
  useEffect(() => {
    const t = setInterval(() => {
      const k = dateKey(new Date());
      setTodayKey((prev) => (prev === k ? prev : k));
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => saveState(state), [state]);

  const cups = cupsOf(state.logs, todayKey);
  const todayGoal = goalFor(todayKey, state.goalCups, state.dayGoals);
  const achieved = isAchieved(state.logs, todayKey, state.goalCups, state.dayGoals);
  const streakDays = streak(state.logs, state.goalCups, todayKey, state.dayGoals);
  const percent = progressPercent(cups, todayGoal);
  const remain = Math.max(0, todayGoal - cups);
  const delta = deltaVsYesterday(state.logs, todayKey);
  const week = useMemo(
    () => weekStats(state.logs, state.goalCups, todayKey, state.dayGoals),
    [state.logs, state.goalCups, state.dayGoals, todayKey]
  );

  const now = useMemo(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return { year: y, month: m };
  }, [todayKey]);
  const statuses = monthStatuses(state.logs, state.goalCups, now.year, now.month, state.dayGoals);
  const achievedCount = monthAchievedCount(state.logs, state.goalCups, now.year, now.month, state.dayGoals);
  const firstDow = new Date(now.year, now.month - 1, 1).getDay();
  const todayDate = Number(todayKey.slice(8));

  const recommended = recommendedCups(Number(weightInput));

  const drink = () => {
    setState((s) => ({
      ...s,
      logs: addCup(s.logs, todayKey),
      // 그날 목표를 함께 남긴다 — 나중에 목표를 바꿔도 과거 달성이 취소되지 않게
      dayGoals: { ...s.dayGoals, [todayKey]: s.dayGoals[todayKey] ?? s.goalCups },
    }));
    // 광고는 오늘 목표를 채운 순간(자연스러운 마무리 지점)에만, 세션당 1회
    if (cups < todayGoal && cups + 1 >= todayGoal) bumpInterstitial(1);
  };
  const undo = () => setState((s) => ({ ...s, logs: removeCup(s.logs, todayKey) }));
  const setGoal = (n: number) => setState((s) => ({ ...s, goalCups: clampGoal(n) }));
  const applyRecommended = () => {
    if (recommended === null) return;
    setState((s) => ({ ...s, goalCups: recommended, weightKg: Number(weightInput) }));
  };

  const editDay = (key: string, next: number) =>
    setState((s) => ({
      ...s,
      logs: setCups(s.logs, key, next),
      dayGoals: next > 0 ? { ...s.dayGoals, [key]: s.dayGoals[key] ?? s.goalCups } : s.dayGoals,
    }));

  const editCups = editKey === null ? 0 : cupsOf(state.logs, editKey);
  const yesterdayCups = cupsOf(state.logs, week.keys[5]);

  return (
    <div className="app">
      <header>
        <h1 className="hdr-title">물 챌린지</h1>
        <p className="hdr-sub">하루 물 마시기, 탭 한 번으로 기록해요</p>
      </header>

      <section className="panel gauge-panel">
        <CupGauge cups={cups} goal={todayGoal} />
        <p className="count-line">
          <strong className="count-big">{cups}</strong>
          <span className="count-goal"> / {todayGoal}잔</span>
        </p>
        <p className="count-sub">
          {(cups * CUP_ML).toLocaleString('ko-KR')}ml / {(todayGoal * CUP_ML).toLocaleString('ko-KR')}ml · 한 잔{' '}
          {CUP_ML}ml
        </p>
        <div className="today-bar">
          <div className="today-fill" style={{ width: `${percent}%` }} />
        </div>
        {achieved ? (
          <p className="badge-done">
            <IconDroplet size={16} /> 오늘 목표 달성 · {percent}%
          </p>
        ) : (
          <p className="today-line">
            <strong className="today-pct">{percent}%</strong>
            <span className="today-remain"> · {remain}잔 남았어요</span>
          </p>
        )}
        <p className="delta-line">
          {delta === 0 ? (
            <span className="delta-flat">어제와 같아요 ({yesterdayCups}잔)</span>
          ) : (
            <span className={delta > 0 ? 'delta-up' : 'delta-down'}>
              {delta > 0 ? <IconArrowUp size={14} /> : <IconArrowDown size={14} />}
              어제보다 {Math.abs(delta)}잔 {delta > 0 ? '더' : '덜'} 마셨어요
            </span>
          )}
        </p>
        <button type="button" className="drink-btn" onClick={drink}>
          <IconPlus size={22} /> 물 한 잔 마셨어요
        </button>
        <button type="button" className="undo-btn" onClick={undo} disabled={cups === 0}>
          <IconUndo size={18} /> 한 잔 취소
        </button>
      </section>

      <section className="panel stat-row">
        <div className="stat">
          <span className="stat-icon"><IconFlame /></span>
          <strong className="stat-num">{streakDays}일</strong>
          <span className="stat-label">연속 달성</span>
        </div>
        <div className="stat">
          <span className="stat-icon"><IconChart /></span>
          <strong className="stat-num">{week.ratePercent}%</strong>
          <span className="stat-label">이번 주 달성률</span>
        </div>
        <div className="stat">
          <span className="stat-icon"><IconCalendar /></span>
          <strong className="stat-num">{achievedCount}일</strong>
          <span className="stat-label">이번 달 달성</span>
        </div>
      </section>

      <section className="panel">
        <h2 className="sec-title">
          <IconChart size={18} /> 최근 7일
        </h2>
        <WeekBars stats={week} goal={todayGoal} />
      </section>

      <section className="panel">
        <h2 className="sec-title">
          <IconCalendar size={18} /> {now.month}월 달성 캘린더
        </h2>
        <div className="cal-grid">
          {WEEKDAYS.map((w) => (
            <span key={w} className="cal-dow">{w}</span>
          ))}
          {Array.from({ length: firstDow }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {statuses.map((s, i) => {
            const key = `${now.year}-${String(now.month).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
            const future = i + 1 > todayDate;
            return (
              <button
                key={key}
                type="button"
                disabled={future}
                onClick={() => setEditKey(editKey === key ? null : key)}
                className={`cal-day cal-${s}${i + 1 === todayDate ? ' cal-today' : ''}${
                  editKey === key ? ' cal-editing' : ''
                }`}
                aria-label={`${now.month}월 ${i + 1}일 기록 수정`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <p className="cal-legend">
          <span className="dot dot-achieved" /> 달성
          <span className="dot dot-partial" /> 일부
          <span className="dot dot-none" /> 없음
        </p>
        {editKey === null ? (
          <p className="cal-hint">날짜를 누르면 지난 기록을 고칠 수 있어요.</p>
        ) : (
          <div className="edit-box">
            <span className="edit-date">
              {Number(editKey.slice(5, 7))}월 {Number(editKey.slice(8))}일
            </span>
            <div className="goal-row">
              <button
                type="button"
                className="step-btn"
                onClick={() => editDay(editKey, editCups - 1)}
                disabled={editCups === 0}
                aria-label="한 잔 줄이기"
              >
                <IconMinus size={20} />
              </button>
              <span className="goal-val">{editCups}잔</span>
              <button
                type="button"
                className="step-btn"
                onClick={() => editDay(editKey, editCups + 1)}
                aria-label="한 잔 늘리기"
              >
                <IconPlus size={20} />
              </button>
            </div>
            <div className="backup-row">
              <button
                type="button"
                className="ghost-btn"
                onClick={() => editDay(editKey, 0)}
                disabled={editCups === 0}
              >
                이 날 기록 삭제
              </button>
              <button type="button" className="ghost-btn" onClick={() => setEditKey(null)}>
                닫기
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="panel">
        <h2 className="sec-title">
          <IconTarget size={18} /> 하루 목표
        </h2>
        <div className="goal-row">
          <button type="button" className="step-btn" onClick={() => setGoal(state.goalCups - 1)} aria-label="목표 줄이기">
            <IconMinus size={20} />
          </button>
          <span className="goal-val">
            {state.goalCups}잔 ({(state.goalCups * CUP_ML).toLocaleString('ko-KR')}ml)
          </span>
          <button type="button" className="step-btn" onClick={() => setGoal(state.goalCups + 1)} aria-label="목표 늘리기">
            <IconPlus size={20} />
          </button>
        </div>
        <p className="cal-hint">목표를 바꿔도 지난 달성 기록은 그대로 남아요.</p>
        <div className="weight-box">
          <label className="field-label" htmlFor="weight">
            <IconScale size={16} /> 체중으로 권장량 계산 (체중×30ml)
          </label>
          <div className="weight-row">
            <input
              id="weight"
              className="field-input"
              type="number"
              inputMode="decimal"
              min={1}
              max={400}
              placeholder="체중 (kg)"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
            />
            <button type="button" className="apply-btn" onClick={applyRecommended} disabled={recommended === null}>
              적용
            </button>
          </div>
          {recommended !== null && (
            <p className="weight-hint">
              권장 목표: 하루 {recommended}잔 ({(recommended * CUP_ML).toLocaleString('ko-KR')}ml)
            </p>
          )}
        </div>
      </section>

      <BackupPanel
        makeBackup={() => exportState(state)}
        restore={(text) => {
          const next = importState(text);
          if (next === null) return false;
          setState(next);
          setWeightInput(next.weightKg === null ? '' : String(next.weightKg));
          return true;
        }}
      />

      <p className="disclaimer">
        권장 수분량은 일반적인 계산식(체중×30ml)에 따른 참고용 수치예요. 의학적 조언이 아니며,
        건강 상태에 따라 적정량은 다를 수 있어요. 기록은 이 기기에만 저장돼요.
      </p>

      {/* 배너는 sticky라 마지막에 와야 화면 하단에 붙는다 */}
      <BannerAd adGroupId={AD_GROUP_ID} />
    </div>
  );
}
