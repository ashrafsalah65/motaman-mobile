import React, { useRef } from 'react';
import { Download, Plus, Upload, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToExcel, importFromExcel } from '../lib/excel';

interface ExcelToolbarProps {
  fileName: string;
  sheetName?: string;
  rows: Record<string, any>[];
  onAdd?: () => void;
  addLabelAr?: string;
  addLabelEn?: string;
  onImportRows?: (rows: Record<string, any>[]) => void;
}

export const ExcelToolbar: React.FC<ExcelToolbarProps> = ({
  fileName,
  sheetName = 'Data',
  rows,
  onAdd,
  addLabelAr = 'إضافة جديد',
  addLabelEn = 'Add New',
  onImportRows
}) => {
  const { t, toast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    exportToExcel(rows, fileName, sheetName);
    toast(t(`تم تجهيز ملف Excel: ${fileName}.xlsx (حفظ / مشاركة)`, `Excel ready: ${fileName}.xlsx (Save / Share)`), 'success');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportRows) return;
    try {
      const parsed = await importFromExcel(file);
      onImportRows(parsed);
      toast(
        t(`تم استيراد ${parsed.length} صف من ملف Excel`, `Imported ${parsed.length} rows from Excel`),
        'success'
      );
    } catch {
      toast(t('تعذر قراءة ملف Excel. تأكد من صيغة الملف.', 'Failed to read Excel file.'), 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onAdd && (
        <button onClick={onAdd} className="motaman-btn-primary py-2 px-4 text-xs sm:text-sm">
          <Plus className="w-4 h-4" />
          <span>{t(addLabelAr, addLabelEn)}</span>
        </button>
      )}
      <button
        onClick={handleExport}
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 active:scale-95 transition-all"
        title={t('تصدير Excel', 'Export Excel')}
      >
        <FileSpreadsheet className="w-4 h-4" />
        <Download className="w-3.5 h-3.5" />
        <span>{t('تصدير Excel', 'Export Excel')}</span>
      </button>
      {onImportRows && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs font-bold text-sky-700 hover:bg-sky-100 active:scale-95 transition-all"
            title={t('استيراد Excel', 'Import Excel')}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t('استيراد Excel', 'Import Excel')}</span>
          </button>
        </>
      )}
    </div>
  );
};
