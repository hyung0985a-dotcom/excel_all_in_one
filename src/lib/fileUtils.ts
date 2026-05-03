import * as XLSX from 'xlsx';
import { SheetInfo, UploadedFile } from '@/types';

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export async function parseFile(file: File): Promise<UploadedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheets: SheetInfo[] = workbook.SheetNames.map((name) => {
          const ws = workbook.Sheets[name];
          const json = XLSX.utils.sheet_to_json(ws, { header: 1 }) as unknown[][];
          const rowCount = Math.max(0, json.filter(row => (row as unknown[]).some(cell => cell !== null && cell !== undefined && cell !== '')).length);
          return { name, rowCount };
        });

        resolve({
          id: generateId(),
          file,
          name: file.name,
          size: file.size,
          sheets,
          selectedSheets: sheets.length > 0 ? [sheets[0].name] : [],
          order: 0,
        });
      } catch {
        reject(new Error(`파일 파싱 실패: ${file.name}`));
      }
    };
    reader.onerror = () => reject(new Error(`파일 읽기 실패: ${file.name}`));
    reader.readAsArrayBuffer(file);
  });
}

export function readWorkbook(file: File): Promise<XLSX.WorkBook> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        resolve(workbook);
      } catch {
        reject(new Error(`워크북 읽기 실패: ${file.name}`));
      }
    };
    reader.onerror = () => reject(new Error(`파일 읽기 실패: ${file.name}`));
    reader.readAsArrayBuffer(file);
  });
}

export function sanitizeSheetName(name: string): string {
  return name.replace(/[:\\/?*\[\]]/g, '_').slice(0, 31);
}
