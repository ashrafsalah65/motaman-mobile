import React, { useState } from 'react';
import { BookOpen, Calculator, FileSpreadsheet, Download, CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUSINESS_GUIDANCE_SECTIONS } from '../data/referenceData';
import { exportToExcel, exportWorkbookToExcel } from '../lib/excel';
import { formatCurrency } from '../lib/contact';

export const GuidancePage: React.FC = () => {
  const { lang, t } = useApp();
  const [buyPrice, setBuyPrice] = useState(500);
  const [shipping, setShipping] = useState(35);
  const [packaging, setPackaging] = useState(15);
  const [storage, setStorage] = useState(20);
  const [commission, setCommission] = useState(15);
  const [sellPrice, setSellPrice] = useState(720);

  const trueCost = buyPrice + shipping + packaging + storage + commission;
  const unitProfit = sellPrice - trueCost;
  const marginPct = sellPrice > 0 ? (unitProfit / sellPrice) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-violet-600" />
          {t('إرشادات إدارة التجارة لكل تاجر', 'Business Guidance for Every Merchant')}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {t(
            'الممارسات الجيدة وإدارة الكاش، التسعير ونقطة التعادل، وإدارة الديون والمخزون.',
            'Good practice & cash management, pricing & break-even, debt & inventory management.'
          )}
        </p>
      </div>

      {/* Interactive True Product Cost Calculator */}
      <div className="motaman-card p-5 bg-gradient-to-l from-motaman-50 to-white space-y-3 border-motaman-200">
        <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-motaman-600" />
          {t('حاسبة التكلفة الحقيقية للقطعة', 'True Product Cost Calculator')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          {[
            { label: t('سعر الشراء', 'Buy Price'), val: buyPrice, set: setBuyPrice },
            { label: t('شحن', 'Shipping'), val: shipping, set: setShipping },
            { label: t('تغليف', 'Packaging'), val: packaging, set: setPackaging },
            { label: t('تخزين', 'Storage'), val: storage, set: setStorage },
            { label: t('عمولة منصة', 'Commission'), val: commission, set: setCommission },
            { label: t('سعر البيع', 'Sell Price'), val: sellPrice, set: setSellPrice }
          ].map((f) => (
            <div key={f.label}>
              <label className="motaman-label">{f.label}</label>
              <input type="number" className="motaman-input py-2" value={f.val} onChange={(e) => f.set(Number(e.target.value) || 0)} />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center pt-1">
          <div className="rounded-2xl bg-white border border-motaman-100 p-2.5">
            <p className="text-[11px] font-bold text-slate-500">{t('التكلفة الحقيقية', 'True Unit Cost')}</p>
            <p className="text-base font-black text-motaman-900">{formatCurrency(trueCost, lang)}</p>
          </div>
          <div className="rounded-2xl bg-white border border-emerald-200 p-2.5">
            <p className="text-[11px] font-bold text-slate-500">{t('صافي ربح القطعة', 'Profit per Unit')}</p>
            <p className={`text-base font-black ${unitProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              {formatCurrency(unitProfit, lang)}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-sky-200 p-2.5">
            <p className="text-[11px] font-bold text-slate-500">{t('هامش الربح', 'Profit Margin')}</p>
            <p className="text-base font-black text-sky-800">{marginPct.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Guidance Sections */}
      <div className="space-y-4">
        {BUSINESS_GUIDANCE_SECTIONS.map((sec) => (
          <section key={sec.id} className="motaman-card p-5 space-y-3">
            <h2 className="text-base font-black text-motaman-900">{t(sec.titleAr, sec.titleEn)}</h2>
            <ul className="space-y-2.5">
              {sec.points.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t(pt.ar, pt.en)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export const ExcelHubPage: React.FC = () => {
  const { db, resetDb, t, toast } = useApp();

  const datasets = [
    { name: 'Merchants', ar: 'التجار', rows: db.merchants },
    { name: 'Transactions', ar: 'المعاملات والحسابات', rows: db.transactions },
    { name: 'Inventory', ar: 'المخزون', rows: db.inventory },
    { name: 'Customers', ar: 'صفقات العملاء والأقساط', rows: db.customerDeals },
    { name: 'Tasks', ar: 'المهام', rows: db.tasks },
    { name: 'Sources', ar: 'مصادر البضائع', rows: db.goodsSources },
    { name: 'Branches', ar: 'الفروع', rows: db.branches },
    { name: 'Transport', ar: 'خطط النقل والتحميل', rows: db.transportPlans },
    { name: 'Banks', ar: 'البنوك', rows: db.banks },
    { name: 'Markets', ar: 'الأسواق الإضافية', rows: db.additionalMarkets },
    { name: 'Inquiries', ar: 'الاستعلامات', rows: db.inquiries },
    { name: 'Promotions', ar: 'الإعلانات والعروض', rows: db.promotions }
  ];

  const handleExportAll = () => {
    exportWorkbookToExcel(
      datasets.map((d) => ({ name: d.name, rows: d.rows as Record<string, any>[] })),
      'motaman-full-backup'
    );
    toast(t('تم تصدير النسخة الكاملة (12 ورقة عمل) بصيغة Excel!', 'Exported full 12-sheet Excel backup!'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            {t('مركز ملفات Excel والنسخ الاحتياطي', 'Excel Files & Full Backup Hub')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('صدّر أي شاشة أو جميع بيانات التطبيق في ملف Excel واحد.', 'Export any module or all data into a single Excel workbook.')}
          </p>
        </div>
        <button onClick={handleExportAll} className="motaman-btn-primary">
          <Download className="w-4 h-4" />
          {t('تصدير كل البيانات (.xlsx)', 'Export All (.xlsx)')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {datasets.map((d) => (
          <div key={d.name} className="motaman-card p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-black text-motaman-900">{t(d.ar, d.name)}</p>
              <p className="text-xs text-slate-500">{d.rows.length} {t('سجل', 'records')}</p>
            </div>
            <button
              onClick={() => {
                exportToExcel(d.rows as Record<string, any>[], `motaman-${d.name.toLowerCase()}`, d.name);
                toast(t(`تم تصدير ${d.ar}`, `Exported ${d.name}`), 'success');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 text-xs font-bold hover:bg-emerald-100"
            >
              <Download className="w-3.5 h-3.5" />
              Excel
            </button>
          </div>
        ))}
      </div>

      <div className="motaman-card p-4 flex items-center justify-between gap-3 bg-rose-50/40 border-rose-200">
        <p className="text-xs font-bold text-rose-800">
          {t('إعادة ضبط البيانات التجريبية إلى الحالة الافتراضية', 'Reset demo database to default seed data')}
        </p>
        <button
          onClick={() => {
            if (window.confirm(t('هل تريد استعادة البيانات الافتراضية؟', 'Restore default demo data?'))) {
              resetDb();
            }
          }}
          className="motaman-btn-danger text-xs shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t('استعادة الافتراضي', 'Reset Demo')}
        </button>
      </div>
    </div>
  );
};
