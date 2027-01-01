import React, { useCallback, useEffect, useState } from 'react';
import { Landmark, DollarSign, TrendingUp, Phone, RefreshCw, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STOCK_AND_MONEY_MARKET } from '../data/referenceData';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { makePhoneCall } from '../lib/contact';

export const ServicesPage: React.FC = () => {
  const { db, updateDb, t, toast } = useApp();
  const [bankFilter, setBankFilter] = useState<'ALL' | 'national' | 'private'>('ALL');
  const [usdConvert, setUsdConvert] = useState(1000);
  const [loadingRates, setLoadingRates] = useState(false);

  const usdRate = db.fxRates.find((r) => r.code === 'USD')?.sell || 50.58;
  const visibleBanks = db.banks.filter((b) => bankFilter === 'ALL' || b.type === bankFilter);

  const fetchLiveFxRates = useCallback(
    async (silent = false) => {
      setLoadingRates(true);
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!res.ok) throw new Error('HTTP error');
        const data = await res.json();
        const egpPerUsd = Number(data?.rates?.EGP);
        if (!egpPerUsd || !Number.isFinite(egpPerUsd)) throw new Error('Invalid EGP rate');

        const updatedRates = db.fxRates.map((fx) => {
          const perUsd = fx.code === 'USD' ? 1 : Number(data?.rates?.[fx.code]);
          if (!perUsd || !Number.isFinite(perUsd)) return fx;
          const mid = egpPerUsd / perUsd;
          const buy = Math.round((mid - mid * 0.002) * 100) / 100;
          const sell = Math.round((mid + mid * 0.002) * 100) / 100;
          const change = Math.round((sell - fx.sell) * 100) / 100;
          return { ...fx, buy, sell, change };
        });

        const nowLabel = new Date().toISOString();
        updateDb((prev) => ({
          ...prev,
          fxRates: updatedRates,
          fxLastUpdatedAt: nowLabel
        }));
        if (!silent) {
          toast(t('تم تحديث أسعار العملات اليومية من الإنترنت بنجاح!', 'Live daily FX rates updated from internet!'), 'success');
        }
      } catch {
        if (!silent) {
          toast(
            t('تعذر التحديث من الإنترنت حالياً — يتم عرض آخر أسعار محفوظة.', 'Could not reach live FX feed — showing latest cached rates.'),
            'warning'
          );
        }
      } finally {
        setLoadingRates(false);
      }
    },
    [db.fxRates, t, toast, updateDb]
  );

  // Auto-refresh once per day when user opens ServicesPage
  useEffect(() => {
    const last = db.fxLastUpdatedAt ? new Date(db.fxLastUpdatedAt).toDateString() : '';
    const today = new Date().toDateString();
    if (last !== today) {
      fetchLiveFxRates(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Landmark className="w-6 h-6 text-motaman-600" />
            {t('الخدمات العامة: البنوك والدولار والبورصة', 'General Services: Banks, FX & Stock Market')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-motaman-600" />
            {t(
              'جميع الأرقام للعرض فقط وتتحدث تلقائياً يومياً من الإنترنت ولا يمكن تعديلها يدوياً.',
              'All figures are strictly read-only and auto-update daily from the internet.'
            )}
          </p>
        </div>
        <ExcelToolbar
          fileName="motaman-banks-fx"
          rows={db.banks.map((b) => ({
            Bank: b.nameEn,
            Type: b.type,
            Hotline: b.hotline,
            LoanRate: b.avgLoanRate,
            DepositRate: b.avgDepositRate
          }))}
        />
      </div>

      {/* Daily Live USD & FX Rates (READ-ONLY) */}
      <section className="motaman-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              {t('أسعار الدولار والعملات اليومية (تحديث تلقائي من الإنترنت)', 'Daily USD & FX Rates (Live Read-Only)')}
            </h2>
            {db.fxLastUpdatedAt && (
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                {t('آخر تحديث:', 'Last updated:')} {new Date(db.fxLastUpdatedAt).toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fetchLiveFxRates(false)}
              disabled={loadingRates}
              className="motaman-btn-secondary py-1.5 px-3.5 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRates ? 'animate-spin' : ''}`} />
              {loadingRates ? t('جاري التحديث...', 'Updating...') : t('تحديث من الإنترنت', 'Refresh Live')}
            </button>

            <div className="flex items-center gap-2 bg-motaman-50 rounded-full px-3 py-1.5 text-xs font-bold border border-motaman-100">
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
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {db.fxRates.map((fx) => (
            <div key={fx.code} className="rounded-2xl bg-motaman-50/70 border border-motaman-100 p-3 text-center">
              <p className="text-xs font-black text-motaman-900">{fx.code}</p>
              <p className="text-[10px] text-slate-500">{t(fx.nameAr, fx.nameEn)}</p>
              <div className="mt-2 space-y-1">
                <p className="text-[11px] font-bold text-emerald-700">
                  {t('شراء', 'Buy')}: {fx.buy.toFixed(2)}
                </p>
                <p className="text-xs font-black text-motaman-900 bg-white rounded-xl py-1 border border-motaman-100">
                  {t('بيع', 'Sell')}: {fx.sell.toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Banks Section (READ-ONLY) */}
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
      </section>

      {/* Stock Exchange & Money Market (READ-ONLY) */}
      <section className="space-y-3">
        <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-motaman-600" />
          {t('البورصة المصرية والسوق النقدي (للعرض فقط)', 'Stock Exchange (EGX) & Money Market (Read-Only)')}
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
