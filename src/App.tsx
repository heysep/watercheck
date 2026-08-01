import { useEffect, useMemo, useState } from 'react';
import { AD_GROUP_ID } from './ads/config';
import { bumpInterstitial } from './ads/interstitial';
import { BannerAd } from './ads/BannerAd';
import { CupGauge } from './components/CupGauge';
import {
  IconCalendar,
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
  isAchieved,
  monthAchievedCount,
  monthStatuses,
  recommendedCups,
  removeCup,
  streak,
} from './core/water';
import { loadState, saveState, type AppState } from './storage';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [todayKey, setTodayKey] = useState(() => dateKey(new Date()));
  const [weightInput, setWeightInput] = useState('');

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
  const achieved = isAchieved(state.logs, todayKey, state.goalCups);
  const streakDays = streak(state.logs, state.goalCups, todayKey);

  const now = useMemo(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return { year: y, month: m };
  }, [todayKey]);
  const statuses = monthStatuses(state.logs, state.goalCups, now.year, now.month);
  const achievedCount = monthAchievedCount(state.logs, state.goalCups, now.year, now.month);
  const firstDow = new Date(now.year, now.month - 1, 1).getDay();
  const todayDate = Number(todayKey.slice(8));

  const recommended = recommendedCups(Number(weightInput));

  const drink = () => {
    setState((s) => ({ ...s, logs: addCup(s.logs, todayKey) }));
    bumpInterstitial(5);
  };
  const undo = () => setState((s) => ({ ...s, logs: removeCup(s.logs, todayKey) }));
  const setGoal = (n: number) => setState((s) => ({ ...s, goalCups: clampGoal(n) }));
  const applyRecommended = () => {
    if (recommended === null) return;
    setState((s) => ({ ...s, goalCups: recommended, weightKg: Number(weightInput) }));
  };

  return (
    <div className="app">
      <header>
        <h1 className="hdr-title">물 챌린지</h1>
        <p className="hdr-sub">하루 물 마시기, 탭 한 번으로 기록해요</p>
      </header>

      <section className="panel gauge-panel">
        <CupGauge cups={cups} goal={state.goalCups} />
        <p className="count-line">
          <strong className="count-big">{cups}</strong>
          <span className="count-goal"> / {state.goalCups}잔</span>
        </p>
        <p className="count-sub">
          {cups * CUP_ML}ml / {state.goalCups * CUP_ML}ml · 한 잔 {CUP_ML}ml
        </p>
        {achieved && (
          <p className="badge-done">
            <IconDroplet size={16} /> 오늘 목표 달성!
          </p>
        )}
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
          <span className="stat-icon"><IconCalendar /></span>
          <strong className="stat-num">{achievedCount}일</strong>
          <span className="stat-label">이번 달 달성</span>
        </div>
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
          {statuses.map((s, i) => (
            <span
              key={i}
              className={`cal-day cal-${s}${i + 1 === todayDate ? ' cal-today' : ''}`}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <p className="cal-legend">
          <span className="dot dot-achieved" /> 달성
          <span className="dot dot-partial" /> 일부
          <span className="dot dot-none" /> 없음
        </p>
      </section>

      <section className="panel">
        <h2 className="sec-title">
          <IconTarget size={18} /> 하루 목표
        </h2>
        <div className="goal-row">
          <button type="button" className="step-btn" onClick={() => setGoal(state.goalCups - 1)} aria-label="목표 줄이기">
            <IconMinus size={20} />
          </button>
          <span className="goal-val">{state.goalCups}잔 ({state.goalCups * CUP_ML}ml)</span>
          <button type="button" className="step-btn" onClick={() => setGoal(state.goalCups + 1)} aria-label="목표 늘리기">
            <IconPlus size={20} />
          </button>
        </div>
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
            <p className="weight-hint">권장 목표: 하루 {recommended}잔 ({recommended * CUP_ML}ml)</p>
          )}
        </div>
      </section>

      <BannerAd adGroupId={AD_GROUP_ID} />

      <p className="disclaimer">
        권장 수분량은 일반적인 계산식(체중×30ml)에 따른 참고용 수치예요. 의학적 조언이 아니며,
        건강 상태에 따라 적정량은 다를 수 있어요. 기록은 이 기기에만 저장돼요.
      </p>
    </div>
  );
}
