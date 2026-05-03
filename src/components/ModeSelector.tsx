'use client';

import { MergeMode } from '@/types';

interface ModeConfig {
  id: MergeMode;
  label: string;
  sublabel: string;
  description: string;
  icon: React.ReactNode;
  badge: string;
}

const MODES: ModeConfig[] = [
  {
    id: 'A',
    label: '시트로 합치기',
    sublabel: '모든 시트',
    description: '각 파일의 모든 시트를 하나의 파일에 별도 시트로 합칩니다',
    badge: '모든 시트',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <path d="M8 21h8M12 17v4"/>
        <line x1="2" y1="10" x2="22" y2="10"/>
        <line x1="9" y1="3" x2="9" y2="17"/>
        <line x1="15" y1="3" x2="15" y2="17"/>
      </svg>
    ),
  },
  {
    id: 'B',
    label: '시트로 합치기',
    sublabel: '특정 시트 선택',
    description: '파일별로 원하는 시트를 선택해 하나의 파일에 합칩니다',
    badge: '시트 선택',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <path d="M8 21h8M12 17v4"/>
        <line x1="2" y1="10" x2="22" y2="10"/>
        <line x1="9" y1="3" x2="9" y2="17"/>
        <path d="M17 6l2 2-4 4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'C',
    label: '행으로 합치기',
    sublabel: '모든 시트',
    description: '모든 파일의 모든 시트 행을 하나의 시트에 수직으로 쌓습니다. 헤더는 첫 파일 기준 1회만 포함',
    badge: '모든 시트',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="5" rx="1"/>
        <rect x="2" y="10" width="20" height="4" rx="1" opacity="0.6"/>
        <rect x="2" y="16" width="20" height="4" rx="1" opacity="0.3"/>
        <path d="M12 21v-3M9 21h6" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'D',
    label: '행으로 합치기',
    sublabel: '특정 시트 선택',
    description: '파일별로 원하는 시트를 선택해 해당 시트의 행을 하나의 시트에 합칩니다',
    badge: '시트 선택',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="5" rx="1"/>
        <rect x="2" y="10" width="20" height="4" rx="1" opacity="0.6"/>
        <path d="M15 18l2 2 4-4" strokeLinecap="round"/>
      </svg>
    ),
  },
];

interface Props {
  selected: MergeMode | null;
  onChange: (mode: MergeMode) => void;
}

export default function ModeSelector({ selected, onChange }: Props) {
  return (
    <div>
      <div className="mb-4">
        <h2 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
          병합 방식 선택
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          파일들을 어떤 방식으로 합칠지 선택하세요
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-card text-left p-4 ${selected === m.id ? 'selected' : ''}`}
            onClick={() => onChange(m.id)}
          >
            <div className="flex items-start justify-between mb-3">
              <div
                style={{
                  color: selected === m.id ? 'var(--accent-green)' : 'var(--text-secondary)',
                  transition: 'color 0.2s',
                }}
              >
                {m.icon}
              </div>
              <span
                className="tag"
                style={{
                  background: selected === m.id ? 'var(--accent-green-glow)' : 'var(--bg-hover)',
                  color: selected === m.id ? 'var(--accent-green)' : 'var(--text-muted)',
                  border: `1px solid ${selected === m.id ? 'var(--accent-green-border)' : 'var(--border-primary)'}`,
                }}
              >
                {m.badge}
              </span>
            </div>

            <div>
              <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 600, marginBottom: 2 }}>
                {m.label}
              </p>
              <p style={{ color: 'var(--accent-green)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace', marginBottom: 8 }}>
                {m.sublabel}
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.5 }}>
                {m.description}
              </p>
            </div>

            {selected === m.id && (
              <div
                className="absolute bottom-3 right-3 flex items-center justify-center rounded-full"
                style={{ width: 20, height: 20, background: 'var(--accent-green)' }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0d1117" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
