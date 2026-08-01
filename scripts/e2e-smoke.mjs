import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
const PORT = 4735;
const BASE = `http://127.0.0.1:${PORT}`;
const ALLOWED = [/ReactNativeWebView is not available/, /Failed to load resource/];
let passed = 0;
const ok = (c, l) => { if (!c) throw new Error('FAIL: ' + l); passed++; console.log('  ok - ' + l); };
const server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { shell: true, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;
try {
  let up = false;
  for (let i = 0; i < 40 && !up; i++) { try { up = (await fetch(BASE)).ok; } catch { await wait(250); } }
  ok(up, 'preview 기동');
  browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && !ALLOWED.some((re) => re.test(m.text()))) errs.push(m.text()); });
  page.on('pageerror', (e) => { if (!ALLOWED.some((re) => re.test(e.message))) errs.push(e.message); });
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  const text = () => page.evaluate(() => document.body.innerText);
  const click = (sel) => page.evaluate((s) => document.querySelector(s)?.click(), sel);
  ok((await text()).includes('물 챌린지'), '홈 타이틀');
  ok((await text()).includes('0 / 8잔'), '초기 상태 0/8잔');
  // 탭 한 번 → 1잔
  await click('.drink-btn'); await wait(150);
  ok((await text()).includes('1 / 8잔'), '한 잔 기록 (1/8잔)');
  await click('.drink-btn'); await click('.drink-btn'); await wait(150);
  ok((await text()).includes('3 / 8잔'), '연속 기록 (3/8잔)');
  ok((await text()).includes('750ml'), 'ml 환산 (750ml)');
  // 취소
  await click('.undo-btn'); await wait(150);
  ok((await text()).includes('2 / 8잔'), '한 잔 취소 (2/8잔)');
  // 리로드 영속성
  await page.reload({ waitUntil: 'networkidle0' });
  ok((await text()).includes('2 / 8잔'), '리로드 후 영속성 (2/8잔)');
  // 체중 권장량: 60kg → 8잔
  await page.evaluate(() => {
    const el = document.querySelector('#weight');
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, '60');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await wait(150);
  ok((await text()).includes('하루 8잔'), '체중 60kg → 권장 8잔');
  // 목표 증가 스텝
  await click('[aria-label="목표 늘리기"]'); await wait(150);
  ok((await text()).includes('2 / 9잔'), '목표 늘리기 (9잔)');
  // 손상 localStorage 내성
  await page.evaluate(() => localStorage.setItem('mywatercheck.state.v1', '{corrupt!!'));
  await page.reload({ waitUntil: 'networkidle0' });
  ok((await text()).includes('0 / 8잔'), '손상 localStorage → 기본 상태 복구');
  const t = await text();
  for (const bad of ['NaN', 'undefined', 'Infinity', '[object']) ok(!t.includes(bad), `노출 없음: ${bad}`);
  ok(errs.length === 0, '콘솔 에러 0건' + (errs.length ? ' — ' + errs[0] : ''));
  console.log(`\nE2E SMOKE PASS — ${passed} assertions`);
} finally { await browser?.close(); server.kill(); }
