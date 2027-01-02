import * as XLSX from 'xlsx';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

async function saveAndShareWorkbook(wb: XLSX.WorkBook, fileName: string): Promise<void> {
  const cleanName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;

  if (Capacitor.isNativePlatform()) {
    const base64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' }) as string;
    const saved = await Filesystem.writeFile({
      path: cleanName,
      data: base64,
      directory: Directory.Cache,
      recursive: true
    });

    // Also attempt saving a persistent copy in Documents
    try {
      await Filesystem.writeFile({
        path: `Motaman/${cleanName}`,
        data: base64,
        directory: Directory.Documents,
        recursive: true
      });
    } catch {
      // Documents may be restricted on some Android versions; Cache + Share always works
    }

    await Share.share({
      title: cleanName,
      text: `Mo'taman Excel Export: ${cleanName}`,
      files: [saved.uri],
      dialogTitle: `Save / Share ${cleanName}`
    });
    return;
  }

  // Standard web browser download
  XLSX.writeFile(wb, cleanName);
}

/**
 * Export an array of objects to a clean .xlsx file (works on Android APK, iOS & Web).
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
  saveAndShareWorkbook(wb, fileName).catch((err) => {
    console.error('Excel export failed:', err);
  });
}

/**
 * Export multiple sheets in a single workbook (works on Android APK, iOS & Web).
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
  saveAndShareWorkbook(wb, fileName).catch((err) => {
    console.error('Excel workbook export failed:', err);
  });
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
