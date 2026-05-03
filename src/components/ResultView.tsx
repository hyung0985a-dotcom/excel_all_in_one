'use client';

import { MergeResult } from '@/types';

interface Props {
  result: MergeResult;
  onDownload: () => void;
  onReset: () => void;
}

export default function ResultView({ result, onDownload, onReset }: Props) {
  return (
    <div className="animate-fade-in">
      {/* Success header */}
      <div className="flex flex-col items-center py-8 mb-6">
        <div
          className="flex items-center justify-center rounded-full mb-4"
          style={{
            width: 64, height: 64,
            background: 'var(--accent-green-glow)',
            border: '2px solid var(--accent-green-border)',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
          병합 완료!
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
          파일이 준비되었습니다
        </p>
      </div>

      {/* Stats */}
      <div
        className="grid grid-cols-2 gap-3 mb-5 rounded-lg p-4"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)' }}
      >
        <div className="text-center">
          <p style={{ color: 'var(--accent-green)', fontSize: 28, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, lineHeight: 1.2 }}>
            {result.totalSheets}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>시트 수</p>
        </div>
        <div className="text-center">
          <p style={{ color: 'var(--accent-green)', fontSize: 28, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, lineHeight: 1.2 }}>
            {result.totalRows.toLocaleString()}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>데이터 행 수</p>
        </div>
      </div>

      {/* Output file name */}
      <div
        className="flex items-center gap-3 mb-5 px-4 py-3 rounded-lg"
        style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <span style={{ color: 'var(--accent-green)', fontSize: 13, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 500 }}>
          {result.outputFileName}.xlsx
        </span>
      </div>

      {/* Warnings */}
      {result.warnings.length > 0 && (
        <div className="warning-box p-4 mb-5">
          <div className="flex items-center gap-2 mb-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <span style={{ color: 'var(--warning)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 500 }}>
              컬럼 불일치 경고 ({result.warnings.length}건)
            </span>
          </div>
          <div className="space-y-1">
            {result.warnings.map((w, i) => (
              <p key={i} style={{ color: 'var(--warning)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace', opacity: 0.85 }}>
                · {w}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col gap-3">
        <button
          className="btn-primary"
          style={{ padding: '13px 24px', fontSize: 15, width: '100%' }}
          onClick={onDownload}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {result.outputFileName || 'merged_result'}.xlsx 다운로드
        </button>

        <button
          className="btn-ghost"
          style={{ padding: '11px 24px', fontSize: 14, width: '100%' }}
          onClick={onReset}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-4"/>
          </svg>
          다시 시작
        </button>
      </div>

      {/* Privacy note */}
      <div className="flex items-center gap-2 justify-center mt-5">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <p style={{ color: 'var(--text-muted)', fontSize: 11 }}>
          파일이 서버에 저장되지 않았습니다 — 브라우저 메모리에서만 처리됨
        </p>
      </div>
    </div>
  );
}
