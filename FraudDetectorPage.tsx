import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, TrendingUp, Edit3, Save, X, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MarketBenchmark } from '../types';
import { calculateAppFee } from '../lib/fees';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { ContactButtons } from '../components/ContactButtons';
import { formatCurrency } from '../lib/contact';

export const FraudDetectorPage: React.FC = () => {
  const { db, updateDb, lang, t, isOwner, addAlert, toast } = useApp();
  const [editingBenchmarks, setEditingBenchmarks] = useState(false);
  const [draftBenchmarks, setDraftBenchmarks] = useState<MarketBenchmark[]>(db.benchmarks);

  if (!isOwner) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <div className="motaman-card p-6 space-y-3 border-rose-200">
          <Lock className="w-8 h-8 text-rose-600 mx-auto" />
          <h2 className="text-lg font-black text-rose-800">
            {t('شاشة خاصة بمالك التطبيق فقط', 'Owner-Only Screen')}
          </h2>
        </div>
      </div>
    );
  }

  const flagged = db.transactions.filter((tx) => tx.isUnderReported);

  const handleCorrectValue = (txId: string, newVal: number) => {
    const newFee = calculateAppFee(newVal, db.feeBrackets);
    updateDb((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              declaredAmount: newVal,
              appFee: newFee,
              customerFeeShare: tx.dealType === 'customer_to_merchant' ? newFee / 2 : 0,
              merchantFeeShare: tx.dealType === 'customer_to_merchant' ? newFee / 2 : newFee,
              isUnderReported: false,
              status: 'active',
              fraudNote: undefined
            }
          : tx
      )
    }));
    addAlert({
      titleAr: '✅ تم تصحيح قيمة صفقة ومبلغ العمولة',
      titleEn: '✅ Deal Value & App Fee Corrected',
      bodyAr: `تم تحديث القيمة إلى ${newVal.toLocaleString()} ج.م والعمولة إلى ${newFee.toLocaleString()} ج.م.`,
      bodyEn: `Updated deal value to ${newVal.toLocaleString()} EGP and fee to ${newFee.toLocaleString()} EGP.`,
      severity: 'success',
      sound: 'chime',
      recipientName: 'Owner Audit Log',
      category: 'fraud'
    });
    toast(t('تم تصحيح قيمة الصفقة وتحديث رسوم التطبيق!', 'Deal corrected & fee updated!'), 'success');
  };

  const startEditBenchmarks = () => {
    setDraftBenchmarks(db.benchmarks.map((b) => ({ ...b })));
    setEditingBenchmarks(true);
  };

  const cancelEditBenchmarks = () => {
    setDraftBenchmarks(db.benchmarks);
    setEditingBenchmarks(false);
  };

  const saveBenchmarks = () => {
    updateDb((prev) => ({
      ...prev,
      benchmarks: draftBenchmarks
    }));
    setEditingBenchmarks(false);
    toast(t('تم حفظ المعايير السعرية المرجعية للسوق بنجاح!', 'Market benchmarks saved successfully!'), 'success');
  };

  const updateDraftField = (id: string, field: 'minExpectedPrice' | 'typicalPrice', val: number) => {
    setDraftBenchmarks((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: val } : b)));
  };

  const exportRows = flagged.map((tx) => ({
    Title: tx.title,
    Merchant: tx.merchantName,
    Trade: tx.tradeType,
    Declared: tx.declaredAmount,
    EstimatedMarket: tx.estimatedMarketValue,
    DeclaredFee: tx.appFee,
    ExpectedFee: tx.expectedFee,
    Note: tx.fraudNote
  }));

  const rowsToShow = editingBenchmarks ? draftBenchmarks : db.benchmarks;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-rose-700 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6" />
            {t('النظام الذكي لكشف تقليل قيمة المبيعات (للمالك فقط)', 'Smart Under-Reported Sales Detector (Owner Only)')}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {t(
              'يكتشف تلقائياً إدخال سيارة أو شقة أو عقار بسعر غير واقعي (مثل 100,000 بدلاً من 2 مليون جنيه) لضمان سداد النسبة العادلة.',
              'Automatically flags unrealistic declared prices (e.g., 100,000 EGP instead of 2M EGP) so the right app fee is protected.'
            )}
          </p>
        </div>
        <ExcelToolbar fileName="motaman-fraud-alerts" rows={exportRows} />
      </div>

      {/* Flagged Deals */}
      <section className="space-y-3">
        <h2 className="text-base font-black text-motaman-900">
          {t(`الصفقات المشبوهة حالياً (${flagged.length})`, `Flagged Deals (${flagged.length})`)}
        </h2>
        {flagged.length === 0 ? (
          <div className="motaman-card p-6 text-center text-emerald-700 font-bold text-sm flex flex-col items-center gap-2">
            <CheckCircle2 className="w-8 h-8" />
            <span>{t('جميع الصفقات الحالية ضمن النطاق السعري العادل!', 'All current deals match fair market ranges!')}</span>
          </div>
        ) : (
          flagged.map((tx) => (
            <div key={tx.id} className="motaman-card p-4 border-2 border-rose-300 bg-rose-50/40 space-y-3">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white text-[10px] font-black px-2.5 py-0.5 mb-1.5">
                    <AlertTriangle className="w-3 h-3" />
                    {t('اشتباه تلاعب في السعر', 'Price Anomaly Detected')}
                  </span>
                  <h3 className="text-base font-black text-rose-950">{tx.title}</h3>
                  <p className="text-xs font-bold text-slate-700">{tx.merchantName} • {tx.tradeType}</p>
                  <p className="text-xs text-rose-800 mt-1">{tx.fraudNote}</p>
                </div>
                <ContactButtons phone={tx.counterpartyPhone} name={tx.merchantName} compact />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="rounded-2xl bg-white border border-rose-200 p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">{t('القيمة المسجلة', 'Declared Value')}</p>
                  <p className="text-sm font-black text-rose-700">{formatCurrency(tx.declaredAmount, lang)}</p>
                </div>
                <div className="rounded-2xl bg-white border border-emerald-200 p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">{t('السعر السوقي المتوقع', 'Est. Market Value')}</p>
                  <p className="text-sm font-black text-emerald-700">
                    {formatCurrency(tx.estimatedMarketValue || 0, lang)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-motaman-200 p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">{t('العمولة المسجلة', 'Declared Fee')}</p>
                  <p className="text-sm font-black text-slate-800">{formatCurrency(tx.appFee, lang)}</p>
                </div>
                <div className="rounded-2xl bg-white border border-amber-300 p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">{t('العمولة العادلة', 'Expected Fee')}</p>
                  <p className="text-sm font-black text-amber-800">{formatCurrency(tx.expectedFee || 0, lang)}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-end">
                <button
                  onClick={() => handleCorrectValue(tx.id, tx.estimatedMarketValue || 2000000)}
                  className="motaman-btn-primary py-2 px-4 text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t(
                    `تصحيح القيمة إلى ${(tx.estimatedMarketValue || 0).toLocaleString()} ج`,
                    `Correct to ${(tx.estimatedMarketValue || 0).toLocaleString()} EGP`
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Market Benchmarks Reference — Owner-only Edit & Save buttons */}
      <section className="motaman-card p-4 space-y-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-motaman-600" />
            {t('المعايير السعرية المرجعية للسوق (تعديل للمالك فقط)', 'Market Reference Benchmarks (Owner Edit Only)')}
          </h2>
          {!editingBenchmarks ? (
            <button onClick={startEditBenchmarks} className="motaman-btn-secondary py-2 px-4 text-xs">
              <Edit3 className="w-3.5 h-3.5" />
              {t('تعديل الأسعار المرجعية', 'Edit Benchmarks')}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={cancelEditBenchmarks} className="motaman-btn-secondary py-2 px-4 text-xs">
                <X className="w-3.5 h-3.5" />
                {t('إلغاء', 'Cancel')}
              </button>
              <button onClick={saveBenchmarks} className="motaman-btn-primary py-2 px-5 text-xs">
                <Save className="w-3.5 h-3.5" />
                {t('حفظ التعديلات', 'Save Changes')}
              </button>
            </div>
          )}
        </div>

        <table className="w-full text-xs min-w-[520px]">
          <thead>
            <tr className="bg-motaman-50 text-motaman-900 font-extrabold">
              <th className="p-2.5 text-start">{t('النشاط / السلعة', 'Trade Category')}</th>
              <th className="p-2.5 text-start">{t('أدنى سعر منطقي (ج.م)', 'Min Realistic (EGP)')}</th>
              <th className="p-2.5 text-start">{t('السعر السوقي المتوسط (ج.م)', 'Typical Market (EGP)')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-motaman-100">
            {rowsToShow.map((b) => (
              <tr key={b.id}>
                <td className="p-2.5 font-bold text-motaman-900">{t(b.tradeTypeAr, b.tradeType)}</td>
                <td className="p-2.5">
                  {editingBenchmarks ? (
                    <input
                      type="number"
                      className="motaman-input max-w-[160px] py-1.5 text-xs font-bold"
                      value={b.minExpectedPrice}
                      onChange={(e) => updateDraftField(b.id, 'minExpectedPrice', Number(e.target.value) || 0)}
                    />
                  ) : (
                    <span className="font-black text-slate-800">
                      {b.minExpectedPrice.toLocaleString('en-US')} {t('ج.م', 'EGP')}
                    </span>
                  )}
                </td>
                <td className="p-2.5">
                  {editingBenchmarks ? (
                    <input
                      type="number"
                      className="motaman-input max-w-[160px] py-1.5 text-xs font-bold"
                      value={b.typicalPrice}
                      onChange={(e) => updateDraftField(b.id, 'typicalPrice', Number(e.target.value) || 0)}
                    />
                  ) : (
                    <span className="font-black text-motaman-700">
                      {b.typicalPrice.toLocaleString('en-US')} {t('ج.م', 'EGP')}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
