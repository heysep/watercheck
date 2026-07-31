import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://mywatercheck.
  appName: 'mywatercheck',
  brand: {
    displayName: '물 챌린지',
    primaryColor: '#1BA8D9',
    // 콘솔에 아이콘 업로드 후 그 URL로 교체할 것 (로컬 경로 금지 — 반려 사유)
    icon: 'https://static.toss.im/appsintoss/61245/2bc82dab-50ea-4bec-a471-7246478abb95.png',
  },
  web: { host: 'localhost', port: 5173, commands: { dev: 'vite', build: 'vite build' } },
  permissions: [],
  outdir: 'dist',
});
