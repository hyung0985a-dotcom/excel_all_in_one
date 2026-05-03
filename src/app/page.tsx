'use client';

import { useCallback, useReducer, useRef, useState } from 'react';
import { UploadedFile, MergeMode, AppStep, MergeResult } from '@/types';
import UploadZone from '@/components/UploadZone';
import FileList from '@/components/FileList';
import ModeSelector from '@/components/ModeSelector';
import SheetSelector from '@/components/SheetSelector';
import FileNameInput from '@/components/FileNameInput';
import ProcessingView from '@/components/ProcessingView';
import ResultView from '@/components/ResultView';
import { mergeSheetsMode } from '@/lib/mergeSheets';
import { mergeRowsMode } from '@/lib/mergeRows';

const STEP_LABELS: Record<AppStep, string> = {
  upload: 'UPLOAD',
  mode: 'MODE',
  sheet: 'SHEET',
  filename: 'FILENAME',
  processing: 'PROCESSING',
  result: 'RESULT',
};

const VISIBLE_STEPS: AppStep[] = ['upload', 'mode', 'sheet', 'filename', 'result'];

interface State {
  files: UploadedFile[];
  mode: MergeMode | null;
  fileName: string;
  step: AppStep;
}

const initial: State = {
  files: [],
  mode: null,
  fileName: 'merged_result',
  step: 'upload',
};

type Action =
  | { type: 'ADD_FILES'; files: UploadedFile[] }
  | { type: 'REMOVE_FILE'; id: string }
  | { type: 'REORDER'; files: UploadedFile[] }
  | { type: 'SET_MODE'; mode: MergeMode }
  | { type: 'SET_SHEET_SELECTION'; fileId: string; sheets: string[] }
  | { type: 'SET_FILENAME'; name: string }
  | { type: 'SET_STEP'; step: AppStep }
  | { type: 'RESET' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_FILES':
      return { ...state, files: [...state.files, ...action.files] };
    case 'REMOVE_FILE':
      return { ...state, files: state.files.filter((f) => f.id !== action.id) };
    case 'REORDER':
      return { ...state, files: action.files };
    case 'SET_MODE':
      return { ...state, mode: action.mode };
    case 'SET_SHEET_SELECTION':
      return {
        ...state,
        files: state.files.map((f) =>
          f.id === action.fileId ? { ...f, selectedSheets: action.sheets } : f
        ),
      };
    case 'SET_FILENAME':
      return { ...state, fileName: action.name };
    case 'SET_STEP':
      return { ...state, step: action.step };
    case 'RESET':
      return { ...initial };
    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initial);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('파일 처리 중...');
  const [mergeResult, setMergeResult] = useState<MergeResult | null>(null);
  const blobRef = useRef<Blob | null>(null);

  const needsSheetSelect = state.mode === 'B' || state.mode === 'D';

  const goNext = useCallback(async () => {
    if (state.step === 'upload') {
      dispatch({ type: 'SET_STEP', step: 'mode' });
    } else if (state.step === 'mode') {
      if (needsSheetSelect) {
        dispatch({ type: 'SET_STEP', step: 'sheet' });
      } else {
        dispatch({ type: 'SET_STEP', step: 'filename' });
      }
    } else if (state.step === 'sheet') {
      dispatch({ type: 'SET_STEP', step: 'filename' });
    } else if (state.step === 'filename') {
      dispatch({ type: 'SET_STEP', step: 'processing' });
      setProgress(0);
      setProgressMsg('파일 읽는 중...');
      try {
        let result: { blob: Blob; result: MergeResult };
        const mode = state.mode!;
        if (mode === 'A' || mode === 'B') {
          result = await mergeSheetsMode(state.files, mode, (p) => {
            setProgress(p);
            setProgressMsg(p < 80 ? '시트 병합 중...' : '파일 생성 중...');
          });
        } else {
          result = await mergeRowsMode(state.files, mode, (p) => {
            setProgress(p);
            setProgressMsg(p < 80 ? '행 병합 중...' : '파일 생성 중...');
          });
        }
        blobRef.current = result.blob;
        setMergeResult({ ...result.result, outputFileName: state.fileName || 'merged_result' });
        dispatch({ type: 'SET_STEP', step: 'result' });
      } catch (e) {
        alert(`병합 실패: ${(e as Error).message}`);
        dispatch({ type: 'SET_STEP', step: 'filename' });
      }
    }
  }, [state, needsSheetSelect]);

  const goBack = useCallback(() => {
    if (state.step === 'mode') dispatch({ type: 'SET_STEP', step: 'upload' });
    else if (state.step === 'sheet') dispatch({ type: 'SET_STEP', step: 'mode' });
    else if (state.step === 'filename') {
      dispatch({ type: 'SET_STEP', step: needsSheetSelect ? 'sheet' : 'mode' });
    }
  }, [state.step, needsSheetSelect]);

  const handleDownload = useCallback(() => {
    if (!blobRef.current) return;
    const url = URL.createObjectURL(blobRef.current);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.fileName || 'merged_result'}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state.fileName]);

  const handleReset = useCallback(() => {
    blobRef.current = null;
    setMergeResult(null);
    setProgress(0);
    dispatch({ type: 'RESET' });
  }, []);

  const canProceed = () => {
    if (state.step === 'upload') return state.files.length >= 1;
    if (state.step === 'mode') return state.mode !== null;
    if (state.step === 'sheet') return state.files.every((f) => f.selectedSheets.length > 0);
    if (state.step === 'filename') return true;
    return false;
  };

  return (
    <div className="grid-bg min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div
              className="flex items-center justify-center rounded"
              style={{ width: 32, height: 32, background: 'var(--accent-green)', flexShrink: 0 }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d1117" strokeWidth="2.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M3 9h18M9 21V9"/>
              </svg>
            </div>
            <div>
              <h1 style={{ color: 'var(--text-primary)', fontSize: 18, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace', letterSpacing: '-0.5px' }}>
                LHJ ALL IN ONE EXCEL
              </h1>
            </div>
            <div className="ml-auto">
              <span className="tag tag-green">v1.0</span>
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'IBM Plex Mono, monospace', marginLeft: 44 }}>
            복수의 엑셀/CSV 파일을 즉시 병합 — 완전 클라이언트 처리
          </p>
        </div>

        {/* Step indicator */}
        {state.step !== 'processing' && state.step !== 'result' && (
          <div className="flex items-center gap-0 mb-6">
            {VISIBLE_STEPS.filter(s => {
              if (s === 'sheet') return needsSheetSelect || state.step === 'sheet';
              return true;
            }).map((s, i, arr) => {
              const isActive = s === state.step;
              const isCompleted = VISIBLE_STEPS.indexOf(s) < VISIBLE_STEPS.indexOf(state.step);
              return (
                <div key={s} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className="flex items-center justify-center rounded-full"
                      style={{
                        width: 28, height: 28,
                        background: isActive ? 'var(--accent-green)' : isCompleted ? 'var(--accent-green-dim)' : 'var(--bg-hover)',
                        border: `2px solid ${isActive ? 'var(--accent-green)' : isCompleted ? 'var(--accent-green-dim)' : 'var(--border-primary)'}`,
                        transition: 'all 0.3s',
                        flexShrink: 0,
                      }}
                    >
                      {isCompleted ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0d1117" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      ) : (
                        <span style={{
                          fontSize: 10,
                          fontFamily: 'IBM Plex Mono, monospace',
                          fontWeight: 700,
                          color: isActive ? '#0d1117' : 'var(--text-muted)',
                        }}>
                          {VISIBLE_STEPS.indexOf(s) + 1}
                        </span>
                      )}
                    </div>
                    <span style={{
                      fontSize: 9,
                      fontFamily: 'IBM Plex Mono, monospace',
                      color: isActive ? 'var(--accent-green)' : isCompleted ? 'var(--accent-green-dim)' : 'var(--text-muted)',
                      marginTop: 4,
                      whiteSpace: 'nowrap',
                    }}>
                      {STEP_LABELS[s]}
                    </span>
                  </div>
                  {i < arr.length - 1 && (
                    <div style={{
                      flex: 1,
                      height: 2,
                      background: isCompleted ? 'var(--accent-green-dim)' : 'var(--border-primary)',
                      margin: '0 4px',
                      marginBottom: 18,
                      transition: 'background 0.3s',
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Main card */}
        <div className="card p-6 animate-fade-in" key={state.step}>

          {state.step === 'upload' && (
            <div>
              <div className="mb-4">
                <h2 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
                  파일 업로드
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                  병합할 엑셀 또는 CSV 파일을 추가하세요
                </p>
              </div>
              <UploadZone
                files={state.files}
                onFilesAdd={(files) => dispatch({ type: 'ADD_FILES', files })}
              />
              <FileList
                files={state.files}
                onRemove={(id) => dispatch({ type: 'REMOVE_FILE', id })}
                onReorder={(files) => dispatch({ type: 'REORDER', files })}
              />
            </div>
          )}

          {state.step === 'mode' && (
            <ModeSelector
              selected={state.mode}
              onChange={(mode) => dispatch({ type: 'SET_MODE', mode })}
            />
          )}

          {state.step === 'sheet' && (
            <SheetSelector
              files={state.files}
              onUpdateSelection={(fileId, sheets) =>
                dispatch({ type: 'SET_SHEET_SELECTION', fileId, sheets })
              }
            />
          )}

          {state.step === 'filename' && (
            <FileNameInput
              value={state.fileName}
              onChange={(name) => dispatch({ type: 'SET_FILENAME', name })}
            />
          )}

          {state.step === 'processing' && (
            <ProcessingView progress={progress} message={progressMsg} />
          )}

          {state.step === 'result' && mergeResult && (
            <ResultView
              result={mergeResult}
              onDownload={handleDownload}
              onReset={handleReset}
            />
          )}
        </div>

        {/* Navigation buttons */}
        {state.step !== 'processing' && state.step !== 'result' && (
          <div className="flex items-center justify-between mt-4">
            <button
              className="btn-ghost"
              style={{ padding: '10px 20px', fontSize: 13, opacity: state.step === 'upload' ? 0 : 1, pointerEvents: state.step === 'upload' ? 'none' : 'auto' }}
              onClick={goBack}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
              이전
            </button>

            <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
              {state.step === 'upload' && state.files.length > 0 && (
                <span className="tag tag-green">{state.files.length}개 파일 준비됨</span>
              )}
            </div>

            <button
              className="btn-primary"
              style={{ padding: '10px 24px', fontSize: 13 }}
              disabled={!canProceed()}
              onClick={goNext}
            >
              {state.step === 'filename' ? '병합 시작' : '다음'}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <div className="flex items-center gap-1.5">
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-green)' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
              클라이언트 전용 처리
            </span>
          </div>
          <span style={{ color: 'var(--border-primary)' }}>|</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
            파일이 서버에 전송되지 않습니다
          </span>
          <span style={{ color: 'var(--border-primary)' }}>|</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}>
            xlsx · xls · csv
          </span>
        </div>
      </div>
    </div>
  );
}
