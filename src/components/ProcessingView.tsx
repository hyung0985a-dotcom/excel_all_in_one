'use client';

interface Props {
  progress: number;
  message: string;
}

export default function ProcessingView({ progress, message }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative mb-6">
        {/* Outer ring */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            border: '3px solid var(--border-primary)',
            position: 'relative',
          }}
        >
          {/* Spinning arc */}
          <div
            className="animate-spin"
            style={{
              position: 'absolute',
              inset: -3,
              borderRadius: '50%',
              border: '3px solid transparent',
              borderTopColor: 'var(--accent-green)',
              borderRightColor: 'rgba(33,208,115,0.4)',
            }}
          />
          {/* Icon center */}
          <div
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
        </div>
      </div>

      <h3 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 600, marginBottom: 6 }}>
        병합 처리 중...
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 24, fontFamily: 'IBM Plex Mono, monospace' }}>
        {message}
      </p>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-2">
          <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
            진행률
          </span>
          <span style={{ color: 'var(--accent-green)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}>
            {progress}%
          </span>
        </div>
        <div className="progress-bar" style={{ height: 6 }}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 20 }}>
        파일이 서버에 전송되지 않습니다 — 브라우저에서만 처리됩니다
      </p>
    </div>
  );
}
