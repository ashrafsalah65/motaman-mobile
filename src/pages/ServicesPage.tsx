import React, { useState } from 'react';
import { Landmark, DollarSign, TrendingUp, Plus, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STOCK_AND_MONEY_MARKET } from '../data/referenceData';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { makePhoneCall } from '../lib/contact';

export const ServicesPage: React.FC = () => {
  const { db, updateDb, t, toast } = useApp();
  const [bankFilter, setBankFilter] = useState<'ALL' | 'national' | 'private'>('ALL');
  const [newBankName, setNewBankName] = useState('');
  const [newBankPhone, setNewBankPhone] = useState('');
  const [usdConvert, setUsdConvert] = useState(1000);

  const usdRate = db.fxRates.find((r) => r.code === 'USD')?.sell || 50.58;
  const visibleBanks = db.banks.filter((b) => bankFilter === 'ALL' || b.type === bankFilter);

  const handleAddPrivateBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName.trim()) return;
    updateDb((prev) => ({
      ...prev,
      banks: [
        ...prev.banks,
        {
          id: `bnk-${Date.now()}`,
          nameAr: newBankName.trim(),
          nameEn: newBankName.trim(),
          type: 'private',
          hotline: newBankPhone.trim() || '19000',
          avgLoanRate: 26,
          avgDepositRate: 20,
          headquarters: 'Cairo'
        }
      ]
    }));
    setNewBankName('');
    setNewBankPhone('');
    toast(t('تمت إضافة البنك الخاص بنجاح', 'Private bank added'), 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Landmark className="w-6 h-6 text-motaman-600" />
            {t('الخدمات العامة: البنوك والدولار والبورصة', 'General Services: Banks, FX & Stock Market')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('مرتبطة مباشرة بحركة البيع والشراء وتسعير البضائع المستوردة.', 'Linked directly to buying, selling & import trade pricing.')}
          </p>
        </div>
        <ExcelToolbar
          fileName="motaman-banks-fx"
          rows={db.banks.map((b) => ({ Bank: b.nameEn, Type: b.type, Hotline: b.hotline, LoanRate: b.avgLoanRate, DepositRate: b.avgDepositRate }))}
        />
      </div>

      {/* Daily USD & FX Rates */}
      <section className="motaman-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            {t('أسعار الدولار والعملات اليومية (قابلة للتحديث)', 'Daily USD & FX Rates (Editable)')}
          </h2>
          <div className="flex items-center gap-2 bg-motaman-50 rounded-full px-3 py-1.5 text-xs font-bold">
            <span>USD</span>
            <input
              type="number"
              className="w-20 bg-white rounded-full px-2 py-0.5 text-center border border-motaman-200"
              value={usdConvert}
              onChange={(e) => setUsdConvert(Number(e.target.value) || 0)}
            />
            <span>= {(usdConvert * usdRate).toLocaleString('en-US', { maximumFractionDigits: 0 })} EGP</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {db.fxRates.map((fx, idx) => (
            <div key={fx.code} className="rounded-2xl bg-motaman-50/70 border border-motaman-100 p-3 text-center">
              <p className="text-xs font-black text-motaman-900">{fx.code}</p>
              <p className="text-[10px] text-slate-500">{t(fx.nameAr, fx.nameEn)}</p>
              <div className="mt-1.5 space-y-1">
                <p className="text-[11px] font-bold text-emerald-700">{t('شراء', 'Buy')}: {fx.buy.toFixed(2)}</p>
                <input
                  type="number"
                  step="0.01"
                  className="w-full rounded-xl border border-motaman-200 bg-white text-center text-xs font-black text-motaman-900 py-0.5"
                  value={fx.sell}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    updateDb((prev) => ({
                      ...prev,
                      fxRates: prev.fxRates.map((r, i) => (i === idx ? { ...r, sell: val } : r))
                    }));
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Banks Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black text-motaman-900">
            {t('البنوك الوطنية والخاصة في مصر', 'Egyptian National & Private Banks')}
          </h2>
          <div className="flex gap-1.5">
            {(['ALL', 'national', 'private'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setBankFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold border ${
                  bankFilter === f ? 'bg-motaman-600 text-white border-motaman-600' : 'bg-white border-motaman-200 text-motaman-800'
                }`}
              >
                {f === 'ALL' ? t('الكل', 'All') : f === 'national' ? t('بنوك وطنية', 'National') : t('بنوك خاصة', 'Private')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleBanks.map((b) => (
            <div key={b.id} className="motaman-card p-4 flex flex-col justify-between gap-2">
              <div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    b.type === 'national' ? 'bg-motaman-100 text-motaman-800' : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {b.type === 'national' ? t('بنك وطني', 'National Bank') : t('بنك خاص', 'Private Bank')}
                </span>
                <h3 className="text-sm font-black text-motaman-900 mt-1.5">{t(b.nameAr, b.nameEn)}</h3>
                <p className="text-[11px] text-slate-500">{b.headquarters}</p>
                <div className="flex gap-3 mt-2 text-[11px] font-bold">
                  <span className="text-rose-700">{t('فائدة الإقراض:', 'Loan:')} {b.avgLoanRate}%</span>
                  <span className="text-emerald-700">{t('العائد:', 'Deposit:')} {b.avgDepositRate}%</span>
                </div>
              </div>
              <button
                onClick={() => makePhoneCall(b.hotline)}
                className="motaman-btn-call w-full py-2 mt-1"
              >
                <Phone className="w-3.5 h-3.5" />
                {t(`الخط الساخن: ${b.hotline}`, `Hotline: ${b.hotline}`)}
              </button>
            </div>
          ))}
        </div>

        {/* Add another private bank */}
        <form onSubmit={handleAddPrivateBank} className="motaman-card p-3.5 flex flex-col sm:flex-row gap-2">
          <input className="motaman-input flex-1" value={newBankName} onChange={(e) => setNewBankName(e.target.value)} placeholder={t('إضافة أي بنك خاص آخر...', 'Add any other private bank...')} />
          <input className="motaman-input sm:w-40" value={newBankPhone} onChange={(e) => setNewBankPhone(e.target.value)} placeholder={t('الخط الساخن', 'Hotline')} />
          <button type="submit" className="motaman-btn-primary py-2 px-4 text-xs shrink-0">
            <Plus className="w-4 h-4" />
            {t('إضافة بنك', 'Add Bank')}
          </button>
        </form>
      </section>

      {/* Stock Exchange & Money Market */}
      <section className="space-y-3">
        <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-motaman-600" />
          {t('البورصة المصرية والسوق النقدي المرتبط بالتجارة', 'Stock Exchange (EGX) & Money Market')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STOCK_AND_MONEY_MARKET.map((item) => (
            <div key={item.symbol} className="motaman-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-motaman-700 bg-motaman-50 px-2.5 py-0.5 rounded-full">
                  {item.symbol}
                </span>
                <span
                  className={`text-xs font-black ${
                    item.change.startsWith('-') ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {item.change}
                </span>
              </div>
              <h3 className="text-sm font-black text-motaman-900 mt-2">{t(item.nameAr, item.nameEn)}</h3>
              <p className="text-lg font-black text-motaman-800 mt-0.5">{item.value}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {t('مرتبط بـ:', 'Linked to:')} {t(item.linkedTradeAr, item.linkedTradeEn)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
