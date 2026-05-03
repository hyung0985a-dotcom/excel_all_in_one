'use client';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function FileNameInput({ value, onChange }: Props) {
  return (
    <div>
      <div className="mb-4">
        <h2 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
          출력 파일명 설정
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          다운로드될 파일명을 입력하세요
        </p>
      </div>

      <div className="card p-5">
        <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace', marginBottom: 8 }}>
          파일명
        </label>

        <div className="flex items-center gap-0">
          <div
            className="flex items-center flex-1 input-field"
            style={{
              padding: '10px 14px',
              borderRight: 'none',
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ flexShrink: 0, marginRight: 8 }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value.replace(/[<>:"/\\|?*]/g, ''))}
              placeholder="merged_result"
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'IBM Plex Mono, monospace',
                fontSize: 14,
                width: '100%',
              }}
            />
          </div>
          <div
            className="flex items-center px-3"
            style={{
              background: 'var(--bg-hover)',
              border: '1px solid var(--border-primary)',
              borderLeft: 'none',
              borderTopRightRadius: 6,
              borderBottomRightRadius: 6,
              height: 42,
              color: 'var(--text-muted)',
              fontFamily: 'IBM Plex Mono, monospace',
              fontSize: 13,
              flexShrink: 0,
            }}
          >
            .xlsx
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <p style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
            특수문자 &lt;&gt;:&quot;/\|?* 는 자동 제거됩니다
          </p>
          <p style={{ color: value.length > 80 ? 'var(--warning)' : 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
            {value.length}/100
          </p>
        </div>

        {value.trim() && (
          <div
            className="mt-3 flex items-center gap-2 px-3 py-2 rounded"
            style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)' }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace' }}>
              다운로드 파일명:{' '}
              <span style={{ color: 'var(--accent-green)' }}>
                {value.trim() || 'merged_result'}.xlsx
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
