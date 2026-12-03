import { TableCell, TableData } from '../../types/manuscript';

export type ResolvedSlot =
  | {
      kind: 'origin';
      cell: TableCell;
      colIndex: number;
      colSpan: number;
      rowSpan: number;
    }
  | {
      kind: 'vmerge-cont';
      colIndex: number;
      colSpan: number;
    }
  | {
      kind: 'hmerge-cont';
      colIndex: number;
    };

export interface ResolvedTableRow {
  isHeader: boolean;
  keepTogether: boolean;
  slots: ResolvedSlot[];
}

export function resolveTableGrid(table: TableData): ResolvedTableRow[] {
  const numCols = table.columnWidthsPct.length;
  const activeVSpans: number[] = new Array(numCols).fill(0);
  const resolved: ResolvedTableRow[] = [];

  for (const row of table.rows) {
    const slots: ResolvedSlot[] = [];
    let cellIdx = 0;
    let col = 0;

    while (col < numCols) {
      if (activeVSpans[col] > 0) {
        slots.push({ kind: 'vmerge-cont', colIndex: col, colSpan: 1 });
        activeVSpans[col]--;
        col++;
        continue;
      }

      const cell = row.cells[cellIdx];
      if (!cell) {
        slots.push({
          kind: 'origin',
          cell: { runs: [{ text: '' }] },
          colIndex: col,
          colSpan: 1,
          rowSpan: 1,
        });
        col++;
        continue;
      }

      cellIdx++;
      const colSpan = Math.max(1, Math.min(cell.colSpan || 1, numCols - col));
      const rowSpan = Math.max(1, cell.rowSpan || 1);

      slots.push({
        kind: 'origin',
        cell,
        colIndex: col,
        colSpan,
        rowSpan,
      });

      if (rowSpan > 1) {
        for (let c = col; c < col + colSpan; c++) {
          activeVSpans[c] = rowSpan - 1;
        }
      }

      for (let k = 1; k < colSpan; k++) {
        slots.push({ kind: 'hmerge-cont', colIndex: col + k });
      }

      col += colSpan;
    }

    resolved.push({
      isHeader: Boolean(row.isHeader),
      keepTogether: Boolean(row.keepTogether),
      slots,
    });
  }

  return resolved;
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
