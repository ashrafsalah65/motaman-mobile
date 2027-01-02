import React, { useMemo, useState } from 'react';
import { ShoppingBag, CheckCircle2, AlertTriangle, X, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomerDeal } from '../types';
import { TRADE_TYPES } from '../data/referenceData';
import { calculateFeeSplit } from '../lib/fees';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { ContactButtons } from '../components/ContactButtons';
import { daysUntil, formatCurrency } from '../lib/contact';

export const CustomersPage: React.FC = () => {
  const { db, updateDb, lang, t, addAlert, toast } = useApp();
  const [tradeFilter, setTradeFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [buyerNature, setBuyerNature] = useState('Individual / فرد');
  const [merchantId, setMerchantId] = useState(db.merchants[0]?.id || '');
  const [tradeType, setTradeType] = useState('Apartments');
  const [itemDescription, setItemDescription] = useState('');
  const [agreedPrice, setAgreedPrice] = useState(1500000);
  const [downPayment, setDownPayment] = useState(300000);
  const [installmentMonths, setInstallmentMonths] = useState(36);
  const [merchantInterestRate, setMerchantInterestRate] = useState(19);
  const [nextDueDate, setNextDueDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));

  const bankRate = db.avgBankInterestRate || 25;

  const monthlyInstallment = useMemo(() => {
    const principal = Math.max(0, agreedPrice - downPayment);
    const years = installmentMonths / 12;
    const totalWithInterest = principal * (1 + (merchantInterestRate / 100) * years);
    return installmentMonths > 0 ? Math.round(totalWithInterest / installmentMonths) : 0;
  }, [agreedPrice, downPayment, installmentMonths, merchantInterestRate]);

  const feeSplit = useMemo(
    () => calculateFeeSplit(agreedPrice, 'customer_to_merchant', db.feeBrackets),
    [agreedPrice, db.feeBrackets]
  );

  const visibleDeals = useMemo(() => {
    if (tradeFilter === 'ALL') return db.customerDeals;
    return db.customerDeals.filter((d) => d.tradeType === tradeFilter);
  }, [db.customerDeals, tradeFilter]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const merchant = db.merchants.find((m) => m.id === merchantId);
    const created: CustomerDeal = {
      id: `cd-${Date.now()}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      buyerNature,
      merchantId,
      merchantName: merchant?.tradeName || merchant?.name || '',
      tradeType,
      itemDescription: itemDescription.trim(),
      agreedPrice,
      downPayment,
      installmentMonths,
      merchantInterestRate,
      bankInterestRate: bankRate,
      monthlyInstallment,
      appFeeTotal: feeSplit.totalFee,
      customerFeeShare: feeSplit.customerShare,
      merchantFeeShare: feeSplit.merchantShare,
      nextDueDate,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    updateDb((prev) => ({ ...prev, customerDeals: [created, ...prev.customerDeals] }));
    addAlert({
      titleAr: `🛍️ تذكير قسط عميل قبل 24 ساعة — ${created.customerName}`,
      titleEn: `🛍️ 24h Customer Installment Reminder — ${created.customerName}`,
      bodyAr: `القسط الشهري: ${created.monthlyInstallment.toLocaleString()} ج.م لدى ${created.merchantName} (لتجنب غرامة التأخير).`,
      bodyEn: `Monthly installment: ${created.monthlyInstallment.toLocaleString()} EGP for ${created.merchantName}.`,
      severity: 'warning',
      sound: 'chime',
      recipientName: created.customerName,
      category: 'installment'
    });
    setShowForm(false);
    toast(t('تم تسجيل صفقة العميل وتقسيم العمولة 50/50', 'Customer deal saved with 50/50 fee split'), 'success');
  };

  const handleDelete = (id: string) => {
    updateDb((prev) => ({ ...prev, customerDeals: prev.customerDeals.filter((x) => x.id !== id) }));
    toast(t('تم حذف الصفقة', 'Deal deleted'), 'warning');
  };

  const exportRows = visibleDeals.map((d) => ({
    Customer: d.customerName,
    Phone: d.customerPhone,
    BuyerNature: d.buyerNature,
    Merchant: d.merchantName,
    Trade: d.tradeType,
    Item: d.itemDescription,
    Price: d.agreedPrice,
    DownPayment: d.downPayment,
    Months: d.installmentMonths,
    MerchantRate: `${d.merchantInterestRate}%`,
    BankRate: `${d.bankInterestRate}%`,
    MonthlyInstallment: d.monthlyInstallment,
    CustomerFeeShare: d.customerFeeShare,
    MerchantFeeShare: d.merchantFeeShare,
    NextDueDate: d.nextDueDate
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-emerald-600" />
            {t('شراء العملاء من التجار والتقسيط', 'Customers Buying & Installments')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              `شقق، سيارات، فيلات، أراضي، موبايلات، ملابس • مقارنة الفائدة بالبنك (${bankRate}%) • عمولة التطبيق مناصفة 50/50.`,
              `Apartments, cars, villas, land, phones & clothes • Bank rate compare (${bankRate}%) • 50/50 app fee split.`
            )}
          </p>
        </div>

        <ExcelToolbar
          fileName="motaman-customer-installments"
          rows={exportRows}
          onAdd={() => setShowForm(true)}
          addLabelAr="صفقة عميل جديدة"
          addLabelEn="New Customer Deal"
        />
      </div>

      {/* Trade filter pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setTradeFilter('ALL')}
          className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border ${
            tradeFilter === 'ALL' ? 'bg-motaman-600 text-white border-motaman-600' : 'bg-white border-motaman-200 text-motaman-800'
          }`}
        >
          {t('كل الأنشطة', 'All Trades')}
        </button>
        {TRADE_TYPES.slice(0, 7).map((tr) => (
          <button
            key={tr.id}
            onClick={() => setTradeFilter(tr.id)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border ${
              tradeFilter === tr.id ? 'bg-motaman-600 text-white border-motaman-600' : 'bg-white border-motaman-200 text-motaman-800'
            }`}
          >
            {t(tr.ar, tr.en)}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {visibleDeals.map((d) => {
          const isLowerThanBank = d.merchantInterestRate < d.bankInterestRate;
          const days = daysUntil(d.nextDueDate);
          return (
            <div key={d.id} className="motaman-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-motaman-900">{d.customerName}</h3>
                  <p className="text-xs text-slate-500">
                    {d.buyerNature} • {d.customerPhone} • {d.merchantName}
                  </p>
                  <p className="text-xs font-bold text-motaman-700 mt-1">
                    {d.tradeType} — {d.itemDescription}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                    isLowerThanBank ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isLowerThanBank ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                  {isLowerThanBank
                    ? t(`فائدة أقل من البنك (${d.merchantInterestRate}%)`, `Lower than bank (${d.merchantInterestRate}%)`)
                    : t(`أعلى من البنك (${d.merchantInterestRate}%)`, `Above bank (${d.merchantInterestRate}%)`)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-motaman-50 p-2">
                  <p className="text-[10px] font-bold text-slate-500">{t('السعر المتفق عليه', 'Agreed Price')}</p>
                  <p className="text-xs font-black text-motaman-900">{formatCurrency(d.agreedPrice, lang)}</p>
                </div>
                <div className="rounded-2xl bg-sky-50 p-2">
                  <p className="text-[10px] font-bold text-slate-500">{t('القسط الشهري', 'Monthly')}</p>
                  <p className="text-xs font-black text-sky-900">{formatCurrency(d.monthlyInstallment, lang)}</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-2">
                  <p className="text-[10px] font-bold text-slate-500">{t('رسوم 50/50', 'Fee Split 50/50')}</p>
                  <p className="text-xs font-black text-emerald-900">
                    {d.customerFeeShare} / {d.merchantFeeShare}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-motaman-100">
                <span className={`text-[11px] font-bold ${days !== null && days <= 1 ? 'text-rose-600' : 'text-slate-600'}`}>
                  {days !== null && days <= 1
                    ? t(`⏰ تنبيه 24 ساعة: الاستحقاق ${d.nextDueDate}`, `⏰ 24h Warning: Due ${d.nextDueDate}`)
                    : t(`القسط القادم: ${d.nextDueDate}`, `Next due: ${d.nextDueDate}`)}
                </span>
                <div className="flex items-center gap-1.5">
                  <ContactButtons phone={d.customerPhone} name={d.customerName} compact />
                  <button onClick={() => handleDelete(d.id)} className="motaman-btn-danger py-1.5 px-2.5">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة خطة شراء وتقسيط عميل', 'Add Customer Installment Deal')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('اسم العميل *', 'Customer Name *')}</label>
                  <input className="motaman-input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                </div>
                <div>
                  <label className="motaman-label">{t('هاتف العميل *', 'Customer Phone *')}</label>
                  <input className="motaman-input" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="motaman-label">{t('طبيعة المشتري', 'Buyer Nature')}</label>
                  <input className="motaman-input" value={buyerNature} onChange={(e) => setBuyerNature(e.target.value)} />
                </div>
                <div>
                  <label className="motaman-label">{t('التاجر', 'Merchant')}</label>
                  <select className="motaman-input" value={merchantId} onChange={(e) => setMerchantId(e.target.value)}>
                    {db.merchants.map((m) => (
                      <option key={m.id} value={m.id}>{m.tradeName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="motaman-label">{t('النشاط', 'Trade Type')}</label>
                  <select className="motaman-input" value={tradeType} onChange={(e) => setTradeType(e.target.value)}>
                    {TRADE_TYPES.map((tr) => (
                      <option key={tr.id} value={tr.id}>{t(tr.ar, tr.en)}</option>
                    ))}
                    {(db.customTradeTypes || []).map((tr) => (
                      <option key={tr.id} value={tr.ar}>{t(tr.ar, tr.en)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="motaman-label">{t('وصف السلعة / الوحدة', 'Item Description')}</label>
                <input className="motaman-input" value={itemDescription} onChange={(e) => setItemDescription(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="motaman-label">{t('السعر', 'Price')}</label>
                  <input type="number" className="motaman-input" value={agreedPrice} onChange={(e) => setAgreedPrice(Number(e.target.value))} />
                </div>
                <div>
                  <label className="motaman-label">{t('المقدم', 'Down Payment')}</label>
                  <input type="number" className="motaman-input" value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))} />
                </div>
                <div>
                  <label className="motaman-label">{t('عدد الشهور', 'Months')}</label>
                  <input type="number" className="motaman-input" value={installmentMonths} onChange={(e) => setInstallmentMonths(Number(e.target.value))} />
                </div>
                <div>
                  <label className="motaman-label">{t('فائدة التاجر %', 'Rate %')}</label>
                  <input type="number" step="0.5" className="motaman-input" value={merchantInterestRate} onChange={(e) => setMerchantInterestRate(Number(e.target.value))} />
                </div>
              </div>
              <div>
                <label className="motaman-label">{t('موعد القسط القادم (تنبيه قبل 24 ساعة)', 'Next Installment Date (24h warning)')}</label>
                <input type="date" className="motaman-input" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} />
              </div>
              <div className={`rounded-2xl p-3 text-xs font-bold space-y-1 border ${
                merchantInterestRate < bankRate ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                <p>
                  {t('القسط الشهري التقديري:', 'Estimated Monthly Installment:')}{' '}
                  <strong>{formatCurrency(monthlyInstallment, lang)}</strong>
                </p>
                <p>
                  {t(
                    `عمولة التطبيق (مناصفة 50/50): ${feeSplit.customerShare} ج على العميل + ${feeSplit.merchantShare} ج على التاجر`,
                    `App Fee Split (50/50): ${feeSplit.customerShare} EGP Customer + ${feeSplit.merchantShare} EGP Merchant`
                  )}
                </p>
                <p>
                  {merchantInterestRate < bankRate
                    ? t(`ممتاز: الفائدة أقل من متوسط البنوك (${bankRate}%) لتنشيط المبيعات!`, `Great: lower than average bank rate (${bankRate}%)!`)
                    : t(`تنبيه: الفائدة مساوية أو أعلى من متوسط البنوك (${bankRate}%). يُنصح بتقليلها.`, `Note: equal/above avg bank rate (${bankRate}%).`)}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowForm(false)} className="motaman-btn-secondary py-2 px-4 text-xs">{t('إلغاء', 'Cancel')}</button>
                <button type="submit" className="motaman-btn-primary py-2 px-5 text-xs">
                  <Save className="w-3.5 h-3.5" />
                  {t('حفظ الصفقة', 'Save Deal')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
