export type MergeMode = 'A' | 'B' | 'C' | 'D';
// A: 모든 시트 → 각 시트로 병합
// B: 특정 시트 → 각 시트로 병합
// C: 모든 시트 행 → 한 시트로 병합
// D: 특정 시트 행 → 한 시트로 병합

export interface SheetInfo {
  name: string;
  rowCount: number;
}

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  sheets: SheetInfo[];
  selectedSheets: string[];
  order: number;
}

export type AppStep = 'upload' | 'mode' | 'sheet' | 'filename' | 'processing' | 'result';

export interface MergeResult {
  totalSheets: number;
  totalRows: number;
  warnings: string[];
  outputFileName: string;
}
