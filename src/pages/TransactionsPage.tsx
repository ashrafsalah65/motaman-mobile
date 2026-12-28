import React, { useMemo, useState } from 'react';
import { FileText, PlusCircle, ShieldAlert, CheckCircle2, X, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FinancialTransaction } from '../types';
import { TRADE_TYPES } from '../data/referenceData';
import { calculateFeeSplit, detectUnderReportedSale } from '../lib/fees';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { ContactButtons } from '../components/ContactButtons';
import { daysUntil, formatCurrency } from '../lib/contact';

interface TransactionsPageProps {
  statementMode?: boolean;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ statementMode = false }) => {
  const { db, updateDb, lang, t, user, isOwner, addAlert, toast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [dirFilter, setDirFilter] = useState<'ALL' | 'owed_to_you' | 'you_owe'>('ALL');

  // Form states
  const [title, setTitle] = useState('');
  const [dealType, setDealType] = useState<FinancialTransaction['dealType']>('merchant_to_merchant');
  const [tradeType, setTradeType] = useState('Cars');
  const [merchantId, setMerchantId] = useState(db.merchants[0]?.id || '');
  const [counterpartyName, setCounterpartyName] = useState('');
  const [counterpartyPhone, setCounterpartyPhone] = useState('');
  const [direction, setDirection] = useState<'owed_to_you' | 'you_owe'>('owed_to_you');
  const [declaredAmount, setDeclaredAmount] = useState(100000);
  const [paidAmount, setPaidAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<FinancialTransaction['paymentMethod']>('instapay');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));

  const feePreview = useMemo(
    () => calculateFeeSplit(declaredAmount, dealType, db.feeBrackets),
    [db.feeBrackets, dealType, declaredAmount]
  );

  const anomalyPreview = useMemo(
    () => detectUnderReportedSale(tradeType, declaredAmount, db.benchmarks, db.feeBrackets),
    [db.benchmarks, db.feeBrackets, declaredAmount, tradeType]
  );

  const visibleTx = useMemo(() => {
    let list = isOwner
      ? db.transactions
      : db.transactions.filter((tx) => tx.ownerId === user?.id || tx.merchantId === user?.merchantId);
    if (dirFilter !== 'ALL') list = list.filter((tx) => tx.direction === dirFilter);
    return list;
  }, [db.transactions, dirFilter, isOwner, user]);

  const sumOwed = visibleTx.filter((x) => x.direction === 'owed_to_you').reduce((s, x) => s + x.remainingAmount, 0);
  const sumOwe = visibleTx.filter((x) => x.direction === 'you_owe').reduce((s, x) => s + x.remainingAmount, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const merchant = db.merchants.find((m) => m.id === merchantId);
    const remainingAmount = Math.max(0, declaredAmount - paidAmount);
    const created: FinancialTransaction = {
      id: `tx-${Date.now()}`,
      dealType,
      title: title.trim() || `${tradeType} Deal`,
      tradeType,
      merchantId,
      merchantName: merchant?.name || counterpartyName,
      counterpartyName: counterpartyName.trim() || merchant?.name || '',
      counterpartyPhone: counterpartyPhone.trim() || merchant?.primaryPhone || '',
      ownerId: user?.id || 'owner-1',
      direction,
      declaredAmount,
      paidAmount,
      remainingAmount,
      dueDate,
      paymentMethod,
      appFee: feePreview.totalFee,
      customerFeeShare: feePreview.customerShare,
      merchantFeeShare: feePreview.merchantShare,
      feeStatus: 'unpaid',
      isUnderReported: anomalyPreview.isSuspicious,
      estimatedMarketValue: anomalyPreview.estimatedMarketValue,
      expectedFee: anomalyPreview.expectedFee,
      fraudNote: lang === 'ar' ? anomalyPreview.reasonAr : anomalyPreview.reasonEn,
      status: anomalyPreview.isSuspicious ? 'flagged' : remainingAmount === 0 ? 'completed' : 'active',
      createdAt: new Date().toISOString()
    };

    updateDb((prev) => ({
      ...prev,
      transactions: [created, ...prev.transactions]
    }));

    if (anomalyPreview.isSuspicious) {
      addAlert({
        titleAr: '🚨 تنبيه ذكي: اشتباه تقليل قيمة صفقة!',
        titleEn: '🚨 Smart Alert: Under-Reported Deal Detected!',
        bodyAr: anomalyPreview.reasonAr,
        bodyEn: anomalyPreview.reasonEn,
        severity: 'urgent',
        sound: 'warning',
        recipientName: 'Ashraf Salah (Owner)',
        category: 'fraud'
      });
    } else if ((daysUntil(dueDate) ?? 9) <= 2 && remainingAmount > 0) {
      addAlert({
        titleAr: '🔔 تذكير 48 ساعة قبل موعد السداد',
        titleEn: '🔔 48h Payment Due Reminder',
        bodyAr: `${created.title} — المتبقي ${remainingAmount.toLocaleString()} ج.م مستحق خلال ${daysUntil(dueDate)} يوم.`,
        bodyEn: `${created.title} — Remaining ${remainingAmount.toLocaleString()} EGP due soon.`,
        severity: 'warning',
        sound: 'chime',
        recipientName: created.merchantName,
        category: 'payment'
      });
    }

    setShowForm(false);
    setTitle('');
    toast(t('تم تسجيل المعاملة وحساب رسوم التطبيق تلقائياً', 'Deal recorded & app fee calculated'), 'success');
  };

  const handleMarkFeePending = (tx: FinancialTransaction) => {
    const ref = window.prompt(t('أدخل رقم مرجع تحويل InstaPay:', 'Enter InstaPay Reference Number:'), 'INSTA-');
    if (!ref) return;
    updateDb((prev) => ({
      ...prev,
      transactions: prev.transactions.map((x) =>
        x.id === tx.id ? { ...x, feeStatus: 'pending_verification', feePaidRef: ref, feeSubmittedAt: new Date().toISOString() } : x
      )
    }));
    addAlert({
      titleAr: `💳 إشعار دفع رسوم مؤتمن من ${tx.merchantName}`,
      titleEn: `💳 Mo'taman Fee Paid Notice from ${tx.merchantName}`,
      bodyAr: `مرجع InstaPay: ${ref} — قيمة الرسوم: ${tx.appFee} ج.م.`,
      bodyEn: `InstaPay Ref: ${ref} — Fee: ${tx.appFee} EGP.`,
      severity: 'info',
      sound: 'chime',
      recipientName: 'Ashraf Salah (Owner)',
      category: 'fee'
    });
    toast(t('تم إرسال تأكيد الدفع لمالك التطبيق', 'Payment proof sent to owner'), 'success');
  };

  const handleDelete = (id: string) => {
    updateDb((prev) => ({ ...prev, transactions: prev.transactions.filter((x) => x.id !== id) }));
    toast(t('تم حذف المعاملة', 'Transaction deleted'), 'warning');
  };

  const exportRows = visibleTx.map((tx) => ({
    Title: tx.title,
    DealType: tx.dealType,
    TradeType: tx.tradeType,
    Merchant: tx.merchantName,
    Direction: tx.direction,
    DeclaredAmount: tx.declaredAmount,
    Paid: tx.paidAmount,
    Remaining: tx.remainingAmount,
    AppFee: tx.appFee,
    CustomerFeeShare: tx.customerFeeShare,
    MerchantFeeShare: tx.merchantFeeShare,
    FeeStatus: tx.feeStatus,
    UnderReported: tx.isUnderReported ? 'FLAGGED' : 'OK',
    DueDate: tx.dueDate
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            {statementMode ? (
              <FileText className="w-6 h-6 text-motaman-600" />
            ) : (
              <PlusCircle className="w-6 h-6 text-motaman-600" />
            )}
            {statementMode
              ? t('كشف الحساب وحركة الأموال', 'Account Statement & Ledger')
              : t('جديد — صفقات وشراكات ومدفوعات بنكية', 'New Deal, Partnership & Bank Payments')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              'يتم حساب رسوم مؤتمن تلقائياً حسب الشريحة، مع تنبيه 48 ساعة وكشف تقليل قيمة الصفقات.',
              'Auto fee calculation by tier, 48h reminders & real-time under-reported sale detection.'
            )}
          </p>
        </div>

        <ExcelToolbar
          fileName={statementMode ? 'motaman-account-statement' : 'motaman-transactions'}
          rows={exportRows}
          onAdd={() => setShowForm(true)}
          addLabelAr="معاملة / شراكة جديدة"
          addLabelEn="New Transaction"
        />
      </div>

      {/* Summary & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="motaman-card p-4 bg-emerald-50/50 border-emerald-200">
          <p className="text-xs font-bold text-emerald-700">{t('أموال لك (دائن)', 'Owed to You')}</p>
          <p className="text-xl font-black text-emerald-900">{formatCurrency(sumOwed, lang)}</p>
        </div>
        <div className="motaman-card p-4 bg-rose-50/50 border-rose-200">
          <p className="text-xs font-bold text-rose-700">{t('أموال عليك (مدين)', 'You Owe')}</p>
          <p className="text-xl font-black text-rose-900">{formatCurrency(sumOwe, lang)}</p>
        </div>
        <div className="motaman-card p-4 flex items-center gap-1.5 justify-center">
          {(['ALL', 'owed_to_you', 'you_owe'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setDirFilter(f)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                dirFilter === f ? 'bg-motaman-600 text-white' : 'bg-motaman-50 text-motaman-800'
              }`}
            >
              {f === 'ALL' ? t('الكل', 'All') : f === 'owed_to_you' ? t('لك', 'Owed') : t('عليك', 'Owe')}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {visibleTx.map((tx) => (
          <div
            key={tx.id}
            className={`motaman-card p-4 border-s-4 ${
              tx.isUnderReported
                ? 'border-s-rose-600 bg-rose-50/30'
                : tx.direction === 'owed_to_you'
                ? 'border-s-emerald-500'
                : 'border-s-amber-500'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-black text-motaman-900">{tx.title}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-motaman-50 text-motaman-700 border border-motaman-100">
                    {tx.tradeType}
                  </span>
                  {tx.isUnderReported && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-600 text-white inline-flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      {t('قيمة أقل من السوق!', 'Under-Reported!')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  {tx.merchantName} • {t('الاستحقاق:', 'Due:')} <strong>{tx.dueDate}</strong> • {tx.paymentMethod}
                </p>
                <div className="flex flex-wrap gap-2 text-[11px] font-bold pt-1">
                  <span className="bg-slate-100 px-2.5 py-0.5 rounded-full">
                    {t('القيمة:', 'Value:')} {formatCurrency(tx.declaredAmount, lang)}
                  </span>
                  <span className="bg-motaman-50 text-motaman-800 px-2.5 py-0.5 rounded-full">
                    {t('رسوم مؤتمن:', 'App Fee:')} {formatCurrency(tx.appFee, lang)}
                    {tx.dealType === 'customer_to_merchant' &&
                      ` (50/50: ${tx.customerFeeShare} / ${tx.merchantFeeShare})`}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full ${
                      tx.feeStatus === 'paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : tx.feeStatus === 'pending_verification'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {tx.feeStatus === 'paid'
                      ? t('الرسوم مدفوعة ✓', 'Fee Paid ✓')
                      : tx.feeStatus === 'pending_verification'
                      ? t(`بانتظار التأكيد (${tx.feePaidRef})`, `Pending (${tx.feePaidRef})`)
                      : t('رسوم غير مدفوعة', 'Fee Unpaid')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <ContactButtons phone={tx.counterpartyPhone} compact />
                {tx.feeStatus === 'unpaid' && (
                  <button
                    onClick={() => handleMarkFeePending(tx)}
                    className="motaman-btn-primary py-1.5 px-3 text-[11px]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('أرسلت إنستاباي', 'Paid InstaPay')}
                  </button>
                )}
                <button onClick={() => handleDelete(tx.id)} className="motaman-btn-danger py-1.5 px-2.5">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Transaction Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">
                {t('إضافة معاملة / شراكة / دفع بنكي', 'New Deal / Partnership / Bank Payment')}
              </h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-3">
              <div>
                <label className="motaman-label">{t('عنوان الصفقة / البيان *', 'Deal Title *')}</label>
                <input className="motaman-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('نوع التعامل', 'Deal Type')}</label>
                  <select className="motaman-input" value={dealType} onChange={(e) => setDealType(e.target.value as any)}>
                    <option value="merchant_to_merchant">{t('تاجر ↔ تاجر', 'Merchant ↔ Merchant')}</option>
                    <option value="customer_to_merchant">{t('عميل ↔ تاجر (تقسيم 50/50)', 'Customer ↔ Merchant (50/50 Fee)')}</option>
                    <option value="partnership">{t('شراكة جديدة', 'New Partnership')}</option>
                    <option value="bank_payment">{t('دفعة بنكية لحساب جديد', 'Bank Payment')}</option>
                  </select>
                </div>
                <div>
                  <label className="motaman-label">{t('نوع التجارة', 'Trade Category')}</label>
                  <select className="motaman-input" value={tradeType} onChange={(e) => setTradeType(e.target.value)}>
                    {TRADE_TYPES.map((tr) => (
                      <option key={tr.id} value={tr.id}>{t(tr.ar, tr.en)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('التاجر', 'Merchant')}</label>
                  <select className="motaman-input" value={merchantId} onChange={(e) => setMerchantId(e.target.value)}>
                    {db.merchants.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="motaman-label">{t('اتجاه الحركة المالية', 'Financial Direction')}</label>
                  <select className="motaman-input" value={direction} onChange={(e) => setDirection(e.target.value as any)}>
                    <option value="owed_to_you">{t('أموال لك (مستحقة من التاجر)', 'Owed to You')}</option>
                    <option value="you_owe">{t('أموال عليك (مستحقة للتاجر)', 'You Owe')}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="motaman-label">{t('قيمة الصفقة (ج.م)', 'Value (EGP)')}</label>
                  <input type="number" className="motaman-input" value={declaredAmount} onChange={(e) => setDeclaredAmount(Number(e.target.value) || 0)} />
                </div>
                <div>
                  <label className="motaman-label">{t('المدفوع', 'Paid')}</label>
                  <input type="number" className="motaman-input" value={paidAmount} onChange={(e) => setPaidAmount(Number(e.target.value) || 0)} />
                </div>
                <div>
                  <label className="motaman-label">{t('تاريخ الاستحقاق', 'Due Date')}</label>
                  <input type="date" className="motaman-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('اسم الطرف الآخر (اختياري)', 'Counterparty Name')}</label>
                  <input className="motaman-input" value={counterpartyName} onChange={(e) => setCounterpartyName(e.target.value)} />
                </div>
                <div>
                  <label className="motaman-label">{t('طريقة السداد', 'Payment Method')}</label>
                  <select className="motaman-input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)}>
                    <option value="instapay">InstaPay</option>
                    <option value="bank">{t('تحويل بنكي', 'Bank Transfer')}</option>
                    <option value="cash">{t('نقداً', 'Cash')}</option>
                    <option value="installment">{t('أقساط', 'Installments')}</option>
                    <option value="check">{t('شيك', 'Cheque')}</option>
                  </select>
                </div>
              </div>

              {/* Live Fee Calculator Card */}
              <div className="rounded-2xl bg-motaman-50 border border-motaman-200 p-3 text-xs font-bold space-y-1">
                <div className="flex justify-between text-motaman-900">
                  <span>{t('رسوم تطبيق مؤتمن المحسوبة تلقائياً:', 'Auto-calculated Mo’taman App Fee:')}</span>
                  <span className="text-motaman-700 font-black">{formatCurrency(feePreview.totalFee, lang)}</span>
                </div>
                {dealType === 'customer_to_merchant' && (
                  <p className="text-[11px] text-emerald-700">
                    {t(
                      `تُقسم مناصفة: ${feePreview.customerShare} ج على العميل + ${feePreview.merchantShare} ج على التاجر`,
                      `Split 50/50: ${feePreview.customerShare} EGP Customer + ${feePreview.merchantShare} EGP Merchant`
                    )}
                  </p>
                )}
              </div>

              {/* Live Under-Reported Sale Detector Alert */}
              {anomalyPreview.isSuspicious && (
                <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-3 text-xs text-rose-800 space-y-1">
                  <p className="font-black flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    {t('تحذير ذكي: قيمة الصفقة أقل من متوسط السوق!', 'Smart Warning: Below Market Benchmark!')}
                  </p>
                  <p>{t(anomalyPreview.reasonAr, anomalyPreview.reasonEn)}</p>
                  <p className="font-extrabold">
                    {t(
                      `العمولة المتوقعة للسعر السوقي: ${anomalyPreview.expectedFee} ج.م (فارق: ${anomalyPreview.feeGap} ج.م)`,
                      `Expected fee at market price: ${anomalyPreview.expectedFee} EGP (gap: ${anomalyPreview.feeGap} EGP)`
                    )}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="motaman-btn-secondary py-2 px-4 text-xs">{t('إلغاء', 'Cancel')}</button>
                <button type="submit" className="motaman-btn-primary py-2 px-5 text-xs">
                  <Save className="w-3.5 h-3.5" />
                  {t('حفظ المعاملة', 'Save Transaction')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
