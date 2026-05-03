import * as XLSX from 'xlsx';
import { UploadedFile, MergeResult } from '@/types';
import { readWorkbook } from './fileUtils';

function getColumns(rows: unknown[][]): string[] {
  const header = rows[0] as unknown[];
  return header ? header.map((c) => String(c ?? '')) : [];
}

export async function mergeRowsMode(
  files: UploadedFile[],
  mode: 'C' | 'D',
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; result: MergeResult }> {
  const warnings: string[] = [];
  const allRows: unknown[][] = [];
  let headerInserted = false;
  let referenceColumns: string[] | null = null;
  let totalRows = 0;

  for (let i = 0; i < files.length; i++) {
    const uf = files[i];
    const wb = await readWorkbook(uf.file);
    const sheetsToUse =
      mode === 'C'
        ? wb.SheetNames
        : wb.SheetNames.filter((n) => uf.selectedSheets.includes(n));

    for (const sheetName of sheetsToUse) {
      const ws = wb.Sheets[sheetName];
      if (!ws) continue;

      const rows = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        defval: '',
      }) as unknown[][];

      if (rows.length === 0) continue;

      const cols = getColumns(rows);

      if (!headerInserted) {
        referenceColumns = cols;
        allRows.push(rows[0]);
        headerInserted = true;
        const dataRows = rows.slice(1).filter((r) => r.some((c) => c !== '' && c != null));
        allRows.push(...dataRows);
        totalRows += dataRows.length;
      } else {
        if (referenceColumns && cols.join('|') !== referenceColumns.join('|')) {
          warnings.push(
            `컬럼 불일치: "${uf.name}" / 시트 "${sheetName}" — 기준 컬럼과 다릅니다`
          );
        }
        const dataRows = rows.slice(1).filter((r) => r.some((c) => c !== '' && c != null));
        allRows.push(...dataRows);
        totalRows += dataRows.length;
      }
    }

    onProgress?.(Math.round(((i + 1) / files.length) * 80));
  }

  const outWS = XLSX.utils.aoa_to_sheet(allRows);
  const outWB = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(outWB, outWS, 'merged');

  onProgress?.(95);
  const buf = XLSX.write(outWB, { type: 'array', bookType: 'xlsx' });
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  onProgress?.(100);

  return {
    blob,
    result: {
      totalSheets: 1,
      totalRows,
      warnings,
      outputFileName: '',
    },
  };
}
