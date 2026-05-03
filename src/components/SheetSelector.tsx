'use client';

import { UploadedFile } from '@/types';

interface Props {
  files: UploadedFile[];
  onUpdateSelection: (fileId: string, sheets: string[]) => void;
}

export default function SheetSelector({ files, onUpdateSelection }: Props) {
  const toggleSheet = (fileId: string, sheetName: string, currentSelected: string[]) => {
    const has = currentSelected.includes(sheetName);
    let next: string[];
    if (has) {
      next = currentSelected.filter((s) => s !== sheetName);
      if (next.length === 0) return; // must keep at least one
    } else {
      next = [...currentSelected, sheetName];
    }
    onUpdateSelection(fileId, next);
  };

  const selectAll = (fileId: string, sheets: string[]) => onUpdateSelection(fileId, sheets);
  const deselectAll = (fileId: string, sheets: string[]) => {
    if (sheets.length > 0) onUpdateSelection(fileId, [sheets[0]]);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
          시트 선택
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          각 파일에서 병합에 포함할 시트를 선택하세요 (최소 1개)
        </p>
      </div>

      <div className="space-y-3">
        {files.map((uf) => (
          <div key={uf.id} className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2" style={{ flexShrink: 0 }}>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                <span
                  className="truncate"
                  style={{ color: 'var(--text-primary)', fontSize: 13, fontFamily: 'IBM Plex Mono, monospace' }}
                  title={uf.name}
                >
                  {uf.name}
                </span>
                <span className="tag tag-gray flex-shrink-0" style={{ fontSize: 10 }}>
                  {uf.sheets.length}개 시트
                </span>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                <button
                  className="btn-ghost"
                  style={{ padding: '2px 8px', fontSize: 11 }}
                  onClick={() => selectAll(uf.id, uf.sheets.map((s) => s.name))}
                >
                  전체선택
                </button>
                <button
                  className="btn-ghost"
                  style={{ padding: '2px 8px', fontSize: 11 }}
                  onClick={() => deselectAll(uf.id, uf.sheets.map((s) => s.name))}
                >
                  초기화
                </button>
              </div>
            </div>

            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
              {uf.sheets.map((sheet) => {
                const checked = uf.selectedSheets.includes(sheet.name);
                return (
                  <label
                    key={sheet.name}
                    className="flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-colors"
                    style={{
                      background: checked ? 'var(--accent-green-glow)' : 'var(--bg-primary)',
                      border: `1px solid ${checked ? 'var(--accent-green-border)' : 'var(--border-secondary)'}`,
                      borderRadius: 6,
                    }}
                  >
                    <input
                      type="checkbox"
                      className="sheet-checkbox"
                      checked={checked}
                      onChange={() => toggleSheet(uf.id, sheet.name, uf.selectedSheets)}
                    />
                    <div className="min-w-0">
                      <p
                        className="truncate"
                        style={{
                          color: checked ? 'var(--accent-green)' : 'var(--text-primary)',
                          fontSize: 12,
                          fontFamily: 'IBM Plex Mono, monospace',
                        }}
                        title={sheet.name}
                      >
                        {sheet.name}
                      </p>
                      <p style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                        {sheet.rowCount.toLocaleString()} 행
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <span className="tag tag-green">
                {uf.selectedSheets.length}개 선택됨
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                / {uf.sheets.length}개 시트
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
