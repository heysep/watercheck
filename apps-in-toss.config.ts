import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // src/config.ts APP_NAME과 문자 단위 동일. 딥링크 intoss://mywatercheck.
  appName: 'mywatercheck',

  brand: {
    primaryColor: '#1BA8D9',
  },

  permissions: [],
  webBundleDir: 'dist'
});
