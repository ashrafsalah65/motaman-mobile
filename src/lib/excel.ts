import * as XLSX from 'xlsx';

/**
 * Export an array of objects to a clean .xlsx file.
 */
export function exportToExcel<T extends Record<string, any>>(
  rows: T[],
  fileName: string,
  sheetName = 'Sheet1'
): void {
  const safeRows = rows.length > 0 ? rows : [{ Note: 'No records' }];
  const ws = XLSX.utils.json_to_sheet(safeRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  const cleanName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  XLSX.writeFile(wb, cleanName);
}

/**
 * Export multiple sheets in a single workbook.
 */
export function exportWorkbookToExcel(
  sheets: { name: string; rows: Record<string, any>[] }[],
  fileName: string
): void {
  const wb = XLSX.utils.book_new();
  sheets.forEach(({ name, rows }) => {
    const safeRows = rows.length > 0 ? rows : [{ Note: 'Empty' }];
    const ws = XLSX.utils.json_to_sheet(safeRows);
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  });
  const cleanName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  XLSX.writeFile(wb, cleanName);
}

/**
 * Parse an uploaded .xlsx / .xls / .csv file into an array of row objects.
 */
export function importFromExcel(file: File): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          resolve([]);
          return;
        }
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheet];
        const json = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' });
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}
