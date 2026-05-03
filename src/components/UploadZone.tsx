'use client';

import { useCallback, useRef, useState } from 'react';
import { parseFile } from '@/lib/fileUtils';
import { UploadedFile } from '@/types';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 20;
const ALLOWED_TYPES = ['.xlsx', '.xls', '.csv'];

interface Props {
  files: UploadedFile[];
  onFilesAdd: (files: UploadedFile[]) => void;
}

export default function UploadZone({ files, onFilesAdd }: Props) {
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(
    async (rawFiles: File[]) => {
      setErrors([]);
      const errs: string[] = [];
      const valid: File[] = [];

      for (const f of rawFiles) {
        const ext = f.name.split('.').pop()?.toLowerCase();
        if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
          errs.push(`"${f.name}" — 지원하지 않는 형식 (xlsx/xls/csv만 가능)`);
          continue;
        }
        if (f.size > MAX_FILE_SIZE) {
          errs.push(`"${f.name}" — 파일 크기 초과 (최대 10MB)`);
          continue;
        }
        if (files.length + valid.length >= MAX_FILES) {
          errs.push(`최대 ${MAX_FILES}개 파일까지만 업로드 가능합니다`);
          break;
        }
        const isDuplicate = files.some((uf) => uf.name === f.name && uf.size === f.size);
        if (isDuplicate) {
          errs.push(`"${f.name}" — 이미 추가된 파일입니다`);
          continue;
        }
        valid.push(f);
      }

      if (errs.length) setErrors(errs);
      if (!valid.length) return;

      setLoading(true);
      try {
        const parsed = await Promise.all(valid.map((f, i) => parseFile(f).then(uf => ({ ...uf, order: files.length + i }))));
        onFilesAdd(parsed);
      } catch (e) {
        setErrors((prev) => [...prev, (e as Error).message]);
      } finally {
        setLoading(false);
      }
    },
    [files, onFilesAdd]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = Array.from(e.dataTransfer.files);
      processFiles(dropped);
    },
    [processFiles]
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = Array.from(e.target.files ?? []);
      processFiles(selected);
      e.target.value = '';
    },
    [processFiles]
  );

  return (
    <div className="w-full">
      <div
        className="relative rounded-lg border-2 border-dashed transition-all duration-200 cursor-pointer"
        style={{
          borderColor: dragging ? 'var(--accent-green)' : 'var(--border-primary)',
          background: dragging ? 'var(--accent-green-glow)' : 'var(--bg-secondary)',
          minHeight: 200,
        }}
        onDragEnter={(e) => { e.preventDefault(); setDragging(true); }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDragging(false); }}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ALLOWED_TYPES.join(',')}
          className="hidden"
          onChange={onInputChange}
        />

        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
          {loading ? (
            <>
              <div
                className="animate-spin mb-4"
                style={{
                  width: 40, height: 40,
                  border: '3px solid var(--border-primary)',
                  borderTopColor: 'var(--accent-green)',
                  borderRadius: '50%',
                }}
              />
              <p style={{ color: 'var(--accent-green)', fontFamily: 'IBM Plex Mono, monospace', fontSize: 14 }}>
                파일 분석 중...
              </p>
            </>
          ) : (
            <>
              <div
                className="mb-4 flex items-center justify-center rounded-lg"
                style={{
                  width: 56, height: 56,
                  background: dragging ? 'var(--accent-green-glow)' : 'var(--bg-tertiary)',
                  border: `1px solid ${dragging ? 'var(--accent-green-border)' : 'var(--border-primary)'}`,
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={dragging ? 'var(--accent-green)' : 'var(--text-muted)'} strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <p style={{ color: dragging ? 'var(--accent-green)' : 'var(--text-primary)', fontSize: 15, fontWeight: 600, marginBottom: 6 }}>
                {dragging ? '여기에 놓으세요' : '파일을 드래그하거나 클릭해서 선택'}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
                .xlsx · .xls · .csv 지원 &nbsp;|&nbsp; 파일당 최대 10MB &nbsp;|&nbsp; 최대 20개
              </p>
              <div className="flex gap-2 flex-wrap justify-center">
                {['xlsx', 'xls', 'csv'].map((ext) => (
                  <span key={ext} className="tag tag-gray">.{ext}</span>
                ))}
              </div>
            </>
          )}
        </div>

        {files.length > 0 && (
          <div
            className="absolute top-3 right-3 tag tag-green"
          >
            {files.length}/{MAX_FILES} 파일
          </div>
        )}
      </div>

      {errors.length > 0 && (
        <div className="mt-3 space-y-1">
          {errors.map((err, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-md px-3 py-2 text-sm"
              style={{ background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.3)', color: 'var(--error)', fontFamily: 'IBM Plex Mono, monospace', fontSize: 12 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {err}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
