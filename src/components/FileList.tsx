'use client';

import { useRef, useState } from 'react';
import { UploadedFile } from '@/types';
import { formatFileSize } from '@/lib/fileUtils';

interface Props {
  files: UploadedFile[];
  onRemove: (id: string) => void;
  onReorder: (files: UploadedFile[]) => void;
}

export default function FileList({ files, onRemove, onReorder }: Props) {
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const draggingId = useRef<string | null>(null);

  if (files.length === 0) return null;

  const handleDragStart = (id: string) => { draggingId.current = id; };
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(id);
  };
  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    setDragOverId(null);
    const fromId = draggingId.current;
    if (!fromId || fromId === targetId) return;
    const fromIdx = files.findIndex((f) => f.id === fromId);
    const toIdx = files.findIndex((f) => f.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const reordered = [...files];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    onReorder(reordered.map((f, i) => ({ ...f, order: i })));
  };

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-2">
        <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace' }}>
          업로드된 파일 ({files.length}개) — 드래그로 순서 변경
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
          병합 순서: 위 → 아래
        </span>
      </div>

      <div
        className="rounded-lg overflow-hidden"
        style={{ border: '1px solid var(--border-primary)' }}
      >
        {/* Table header */}
        <div
          className="grid text-xs font-mono px-3 py-2"
          style={{
            gridTemplateColumns: '24px 1fr 80px 60px 70px 32px',
            gap: '8px',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-muted)',
            borderBottom: '1px solid var(--border-primary)',
            fontFamily: 'IBM Plex Mono, monospace',
          }}
        >
          <span></span>
          <span>파일명</span>
          <span>시트수</span>
          <span>행수</span>
          <span>크기</span>
          <span></span>
        </div>

        {files.map((uf, idx) => (
          <div
            key={uf.id}
            draggable
            onDragStart={() => handleDragStart(uf.id)}
            onDragOver={(e) => handleDragOver(e, uf.id)}
            onDragLeave={() => setDragOverId(null)}
            onDrop={(e) => handleDrop(e, uf.id)}
            onDragEnd={() => { draggingId.current = null; setDragOverId(null); }}
            className={`file-row grid items-center px-3 py-2 ${dragOverId === uf.id ? 'drag-over' : ''}`}
            style={{
              gridTemplateColumns: '24px 1fr 80px 60px 70px 32px',
              gap: '8px',
              borderBottom: idx < files.length - 1 ? '1px solid var(--border-secondary)' : 'none',
            }}
          >
            {/* Drag handle */}
            <div className="drag-handle flex items-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="9" y1="6" x2="15" y2="6"/>
                <line x1="9" y1="12" x2="15" y2="12"/>
                <line x1="9" y1="18" x2="15" y2="18"/>
              </svg>
            </div>

            {/* File name */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="tag tag-gray flex-shrink-0" style={{ fontSize: 10 }}>
                {idx + 1}
              </span>
              <div className="min-w-0">
                <p
                  className="truncate"
                  style={{ color: 'var(--text-primary)', fontSize: 13, fontFamily: 'IBM Plex Mono, monospace' }}
                  title={uf.name}
                >
                  {uf.name}
                </p>
              </div>
            </div>

            {/* Sheet count */}
            <div>
              <span style={{ color: 'var(--accent-green)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace' }}>
                {uf.sheets.length}개
              </span>
            </div>

            {/* Row count */}
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace' }}>
                {uf.sheets.reduce((s, sh) => s + sh.rowCount, 0).toLocaleString()}
              </span>
            </div>

            {/* Size */}
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace' }}>
                {formatFileSize(uf.size)}
              </span>
            </div>

            {/* Remove */}
            <button
              onClick={() => onRemove(uf.id)}
              className="flex items-center justify-center rounded transition-colors"
              style={{
                width: 28, height: 28,
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--error)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
