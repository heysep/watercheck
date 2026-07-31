import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://watercheck.
  appName: 'watercheck',
  brand: {
    displayName: '물 챌린지',
    primaryColor: '#1BA8D9',
    // 콘솔에 아이콘 업로드 후 그 URL로 교체할 것 (로컬 경로 금지 — 반려 사유)
    icon: 'TODO://upload-to-console-first',
  },
  web: { host: 'localhost', port: 5173, commands: { dev: 'vite', build: 'vite build' } },
  permissions: [],
  outdir: 'dist',
});
