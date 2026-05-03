import * as XLSX from 'xlsx';
import { UploadedFile, MergeResult } from '@/types';
import { readWorkbook, sanitizeSheetName } from './fileUtils';

interface SheetEntry {
  fileName: string;
  sheetName: string;
  worksheet: XLSX.WorkSheet;
}

function resolveSheetNames(entries: SheetEntry[]): Map<SheetEntry, string> {
  const nameCount = new Map<string, number>();
  for (const entry of entries) {
    const n = sanitizeSheetName(entry.sheetName);
    nameCount.set(n, (nameCount.get(n) ?? 0) + 1);
  }

  const result = new Map<SheetEntry, string>();
  const usedNames = new Set<string>();

  for (const entry of entries) {
    const base = sanitizeSheetName(entry.sheetName);
    let name: string;
    if (nameCount.get(base)! > 1) {
      const fileBase = sanitizeSheetName(
        entry.fileName.replace(/\.[^.]+$/, '').slice(0, 20)
      );
      name = sanitizeSheetName(`${fileBase}_${base}`);
    } else {
      name = base;
    }

    // ensure uniqueness with suffix if still clashing
    let finalName = name;
    let idx = 2;
    while (usedNames.has(finalName)) {
      finalName = sanitizeSheetName(`${name.slice(0, 28)}_${idx++}`);
    }
    usedNames.add(finalName);
    result.set(entry, finalName);
  }
  return result;
}

export async function mergeSheetsMode(
  files: UploadedFile[],
  mode: 'A' | 'B',
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; result: MergeResult }> {
  const entries: SheetEntry[] = [];
  const warnings: string[] = [];
  let totalRows = 0;

  for (let i = 0; i < files.length; i++) {
    const uf = files[i];
    const wb = await readWorkbook(uf.file);
    const sheetsToUse =
      mode === 'A' ? wb.SheetNames : wb.SheetNames.filter((n) => uf.selectedSheets.includes(n));

    for (const sheetName of sheetsToUse) {
      const ws = wb.Sheets[sheetName];
      if (!ws) continue;
      const json = XLSX.utils.sheet_to_json(ws, { header: 1 }) as unknown[][];
      totalRows += json.filter((r) => (r as unknown[]).some((c) => c != null && c !== '')).length;
      entries.push({ fileName: uf.name, sheetName, worksheet: ws });
    }

    onProgress?.(Math.round(((i + 1) / files.length) * 80));
  }

  const nameMap = resolveSheetNames(entries);
  const outWB = XLSX.utils.book_new();

  for (const entry of entries) {
    XLSX.utils.book_append_sheet(outWB, entry.worksheet, nameMap.get(entry)!);
  }

  onProgress?.(95);
  const buf = XLSX.write(outWB, { type: 'array', bookType: 'xlsx' });
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  onProgress?.(100);

  return {
    blob,
    result: {
      totalSheets: entries.length,
      totalRows,
      warnings,
      outputFileName: '',
    },
  };
}
