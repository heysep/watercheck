import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const PORT = 4736;
const BASE = `http://127.0.0.1:${PORT}`;
mkdirSync('store-assets', { recursive: true });
const server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { shell: true, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;
try {
  let up = false;
  for (let i = 0; i < 40 && !up; i++) { try { up = (await fetch(BASE)).ok; } catch { await wait(250); } }
  browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  // 636×1048 = 318×524 @2x
  await page.setViewport({ width: 318, height: 524, deviceScaleFactor: 2 });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  // 시연용 데이터 주입: 오늘 5잔 + 최근 스트릭
  await page.evaluate(() => {
    const k = (d) => {
      const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    };
    const logs = {};
    for (let i = 1; i <= 6; i++) { const d = new Date(); d.setDate(d.getDate() - i); logs[k(d)] = 8; }
    logs[k(new Date())] = 5;
    localStorage.setItem('mywatercheck.state.v1', JSON.stringify({ goalCups: 8, weightKg: null, logs }));
  });
  const copy = (title, sub) => page.evaluate(({ title, sub }) => {
    document.querySelector('.shot-copy')?.remove();
    const el = document.createElement('div');
    el.className = 'shot-copy';
    el.style.cssText = 'padding:18px 20px 4px;max-width:480px;margin:0 auto;';
    el.innerHTML = `<div style="font-size:20px;font-weight:900;color:#0E7FA8;line-height:1.3">${title}</div>` +
      `<div style="font-size:13px;color:#5E7B86;margin-top:4px">${sub}</div>`;
    document.body.prepend(el);
  }, { title, sub });
  const shot = async (n, scrollTo) => {
    await page.evaluate((y) => window.scrollTo(0, y), scrollTo);
    await wait(250);
    await page.screenshot({ path: `store-assets/shot${n}.png` });
  };
  await page.reload({ waitUntil: 'networkidle0' }); await wait(300);
  await copy('탭 한 번으로 물 한 잔 기록', '컵이 차오르는 게 눈에 보여요');
  await shot(1, 0);
  await copy('연속 달성 스트릭', '매일 채우면 스트릭이 이어져요');
  await shot(2, 340);
  await copy('이번 달 달성 캘린더', '한 달 습관이 한눈에 보여요');
  await shot(3, 560);
  console.log('shots done');
} finally { await browser?.close(); server.kill(); }
