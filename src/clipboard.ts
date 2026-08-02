import { setClipboardText } from '@apps-in-toss/web-framework';

/**
 * 클립보드 복사. 토스 브릿지 → 웹 표준 → 실패 순으로 시도한다.
 * 어느 쪽도 안 되면 false를 돌려주고, 화면에서는 텍스트를 직접 선택해 복사하도록 안내한다.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await setClipboardText(text);
    return true;
  } catch {
    // 토스 앱 밖이거나 권한 거부 — 웹 표준으로 재시도
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
