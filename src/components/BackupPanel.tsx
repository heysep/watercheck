import { useState } from 'react';
import { copyText } from '../clipboard';
import { IconDownload } from './icons';

type Mode = 'idle' | 'export' | 'import';

/**
 * 기록 백업·복원. 기록이 이 기기에만 남아 있어 기기를 바꾸면 사라지는 문제를 막는다.
 * 파일 다운로드는 토스 웹뷰에서 신뢰하기 어려워 텍스트 복사/붙여넣기 방식으로 처리한다.
 */
export function BackupPanel({
  makeBackup,
  restore,
}: {
  makeBackup: () => string;
  restore: (text: string) => boolean;
}) {
  const [mode, setMode] = useState<Mode>('idle');
  const [backup, setBackup] = useState('');
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');

  const openExport = () => {
    setBackup(makeBackup());
    setMsg('');
    setMode(mode === 'export' ? 'idle' : 'export');
  };
  const openImport = () => {
    setMsg('');
    setMode(mode === 'import' ? 'idle' : 'import');
  };
  const doCopy = async () => {
    const ok = await copyText(backup);
    setMsg(ok ? '백업 내용을 복사했어요.' : '복사가 안 되면 아래 내용을 길게 눌러 직접 복사해 주세요.');
  };
  const doRestore = () => {
    if (restore(paste)) {
      setMsg('복원했어요.');
      setPaste('');
      setMode('idle');
    } else {
      setMsg('백업 내용이 올바르지 않아요. 전체를 그대로 붙여넣어 주세요.');
    }
  };

  return (
    <section className="panel">
      <h2 className="sec-title">
        <IconDownload size={18} /> 기록 백업
      </h2>
      <p className="backup-desc">
        기록은 이 기기에만 저장돼요. 기기를 바꾸기 전에 백업 내용을 복사해 두면 그대로 옮길 수 있어요.
      </p>
      <div className="backup-row">
        <button type="button" className="ghost-btn" onClick={openExport}>
          백업 내용 보기
        </button>
        <button type="button" className="ghost-btn" onClick={openImport}>
          복원하기
        </button>
      </div>
      {mode === 'export' && (
        <>
          <textarea className="backup-text" readOnly value={backup} rows={4} />
          <button type="button" className="ghost-btn" onClick={doCopy}>
            복사하기
          </button>
        </>
      )}
      {mode === 'import' && (
        <>
          <textarea
            className="backup-text"
            placeholder="백업 내용을 붙여넣어 주세요"
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            rows={4}
          />
          <button type="button" className="ghost-btn" onClick={doRestore} disabled={paste.trim() === ''}>
            이 내용으로 복원
          </button>
          <p className="backup-warn">복원하면 지금 기기의 기록은 백업 내용으로 바뀌어요.</p>
        </>
      )}
      {msg !== '' && <p className="backup-msg">{msg}</p>}
    </section>
  );
}
