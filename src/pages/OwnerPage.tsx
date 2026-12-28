import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  Ban,
  Unlock,
  AlertTriangle,
  Copy,
  Edit3
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactButtons } from '../components/ContactButtons';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { formatCurrency } from '../lib/contact';
import { playWarningSound } from '../lib/audio';

export const OwnerPage: React.FC = () => {
  const {
    db,
    updateDb,
    lang,
    t,
    user,
    ownerGateUnlocked,
    setOwnerGateUnlocked,
    addAlert,
    toast
  } = useApp();

  const ownerAccount = db.users.find((u) => u.role === 'owner');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [secQ, setSecQ] = useState('');
  const [err, setErr] = useState('');
  const [photoChecked, setPhotoChecked] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      ownerAccount &&
      name.trim().toLowerCase() === ownerAccount.name.toLowerCase() &&
      password === ownerAccount.password &&
      secQ.trim().toLowerCase() === ownerAccount.securityQuestion.toLowerCase() &&
      photoChecked
    ) {
      setOwnerGateUnlocked(true);
      setErr('');
      toast(t('تم فتح شاشة المالك بنجاح', 'Owner control panel unlocked'), 'success');
    } else {
      setErr(
        t(
          'بيانات التحقق غير مكتملة أو غير صحيحة. تأكد من الاسم وكلمة المرور وعبارة الأمان ومطابقة الصورة.',
          'Invalid owner credentials. Verify name, password, security statement & photo confirmation.'
        )
      );
    }
  };

  if (!ownerGateUnlocked) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="motaman-card p-6 space-y-4 text-center">
          <div className="w-16 h-16 rounded-full bg-motaman-900 text-white flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-black text-motaman-900">
              {t('شاشة المالك فقط (محمية)', 'Owner-Only Screen (Protected)')}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {t(
                'لا يفتح هذه الشاشة إلا مالك التطبيق باستخدام الاسم وكلمة المرور وسؤال الأمان ومطابقة الصورة.',
                'Only the app owner may access this screen using name, password, security statement & photo verification.'
              )}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3 text-start">
            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-motaman-50 border border-motaman-200">
              <img
                src={ownerAccount?.photo || './assets/merchant.jpg'}
                alt="Owner"
                className="w-12 h-12 rounded-full object-cover border-2 border-motaman-600"
              />
              <label className="text-xs font-bold text-motaman-900 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={photoChecked}
                  onChange={(e) => setPhotoChecked(e.target.checked)}
                  className="accent-motaman-600 w-4 h-4"
                />
                {t('أؤكد أن هذه صورة مالك التطبيق', 'Confirm owner photo match')}
              </label>
            </div>
            <div>
              <label className="motaman-label">{t('اسم المالك', 'Owner Name')}</label>
              <input className="motaman-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ashraf Salah" required />
            </div>
            <div>
              <label className="motaman-label">{t('كلمة المرور', 'Password')}</label>
              <input type="password" className="motaman-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="•••••" required />
            </div>
            <div>
              <label className="motaman-label">{t('سؤال / عبارة الأمان', 'Security Statement')}</label>
              <input className="motaman-input" value={secQ} onChange={(e) => setSecQ(e.target.value)} placeholder="motaman" required />
            </div>
            {err && <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl p-2">{err}</p>}
            <button type="submit" className="motaman-btn-primary w-full py-3">
              <ShieldCheck className="w-4 h-4" />
              {t('فتح لوحة المالك', 'Unlock Owner Panel')}
            </button>
            <button
              type="button"
              onClick={() => {
                setName('Ashraf Salah');
                setPassword('admin');
                setSecQ('motaman');
                setPhotoChecked(true);
              }}
              className="w-full text-[11px] font-bold text-motaman-600 underline"
            >
              {t('تعبئة بيانات المالك التجريبية (Ashraf Salah / admin / motaman)', 'Fill demo owner credentials')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingTxs = db.transactions.filter((tx) => tx.feeStatus === 'pending_verification');
  const unpaidTxs = db.transactions.filter((tx) => tx.feeStatus === 'unpaid');
  const totalCollectedFees = db.transactions
    .filter((tx) => tx.feeStatus === 'paid')
    .reduce((s, tx) => s + tx.appFee, 0);

  const handleVerifyAndUnblock = (txId: string, merchantId: string, merchantName: string) => {
    updateDb((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === txId ? { ...tx, feeStatus: 'paid', status: tx.isUnderReported ? 'flagged' : 'completed' } : tx
      ),
      merchants: prev.merchants.map((m) =>
        m.id === merchantId ? { ...m, isBlocked: false, blockReason: undefined, unpaidFeeAmount: 0 } : m
      ),
      users: prev.users.map((u) =>
        u.merchantId === merchantId ? { ...u, isBlocked: false, blockReason: undefined } : u
      )
    }));
    addAlert({
      titleAr: `✅ تم التحقق وفك الحظر عن ${merchantName}`,
      titleEn: `✅ Payment Verified & Unblocked: ${merchantName}`,
      bodyAr: 'تم استلام رسوم تطبيق مؤتمن عبر إنستاباي وإعادة تفعيل حساب التاجر بنجاح.',
      bodyEn: 'InstaPay payment verified. Merchant account is now fully active again.',
      severity: 'success',
      sound: 'chime',
      recipientName: merchantName,
      category: 'fee'
    });
    toast(t('تم اعتماد التحويل وفك حظر التاجر بنجاح', 'Payment verified & merchant unblocked'), 'success');
  };

  const handleWarnAndBlockMerchant = (merchantId: string, merchantName: string, amount: number) => {
    playWarningSound();
    updateDb((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              isBlocked: true,
              unpaidFeeAmount: amount,
              blockReason: t(
                'تم إيقاف الحساب لعدم سداد رسوم تطبيق مؤتمن خلال يومين من إتمام الصفقة.',
                'Account blocked for unpaid Mo’taman app fee after 2 days.'
              )
            }
          : m
      ),
      users: prev.users.map((u) =>
        u.merchantId === merchantId
          ? {
              ...u,
              isBlocked: true,
              blockReason: t(
                'تم إيقاف الحساب لعدم سداد رسوم تطبيق مؤتمن خلال يومين من إتمام الصفقة.',
                'Account blocked for unpaid Mo’taman app fee after 2 days.'
              )
            }
          : u
      )
    }));
    addAlert({
      titleAr: `🚫 إنذار وحظر التاجر ${merchantName}`,
      titleEn: `🚫 Warning & Block: ${merchantName}`,
      bodyAr: `مر يومان دون سداد رسوم مؤتمن (${amount} ج.م). تم حظر التاجر مؤقتاً لحين إرسال التحويل.`,
      bodyEn: `2 days passed without paying app fee (${amount} EGP). Merchant blocked pending InstaPay transfer.`,
      severity: 'urgent',
      sound: 'warning',
      recipientName: merchantName,
      category: 'fee'
    });
    toast(t(`تم إرسال الإنذار وحظر ${merchantName}`, `Warning sent & ${merchantName} blocked`), 'warning');
  };

  const handleUnblockManual = (merchantId: string, merchantName: string) => {
    updateDb((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) => (m.id === merchantId ? { ...m, isBlocked: false, blockReason: undefined } : m)),
      users: prev.users.map((u) => (u.merchantId === merchantId ? { ...u, isBlocked: false, blockReason: undefined } : u))
    }));
    toast(t(`تم فك حظر ${merchantName}`, `${merchantName} unblocked`), 'success');
  };

  const handleEditFeeBracket = (id: string, newFee: number) => {
    updateDb((prev) => ({
      ...prev,
      feeBrackets: prev.feeBrackets.map((b) => (b.id === id ? { ...b, fee: newFee } : b))
    }));
  };

  const exportRows = db.feeBrackets.map((b) => ({
    MinEGP: b.min,
    MaxEGP: b.max ?? 'No Limit',
    AppFeeEGP: b.fee
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-motaman-600" />
            {t('لوحة تحكم المالك والمدفوعات والحظر', 'Owner Control Panel, Payments & Blocking')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(`مرحباً ${user?.name || 'Ashraf Salah'} — صلاحيات الإدارة الكاملة مفعّلة`, 'Full admin privileges unlocked')}
          </p>
        </div>
        <ExcelToolbar fileName="motaman-owner-fee-table" rows={exportRows} />
      </div>

      {/* Owner Payment Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {db.ownerBankAccounts.map((acc) => (
          <div key={acc} className="motaman-card p-4 bg-gradient-to-l from-motaman-50 to-white border-motaman-200 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-motaman-600">{t('حساب المالك / إنستاباي', 'Owner Account / InstaPay')}</p>
              <p className="text-lg font-black text-motaman-950 tracking-wider">{acc}</p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(acc).catch(() => {});
                toast(t(`تم نسخ الرقم ${acc}`, `Copied ${acc}`), 'success');
              }}
              className="w-9 h-9 rounded-full bg-motaman-100 text-motaman-700 flex items-center justify-center hover:bg-motaman-200"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        ))}
        <div className="motaman-card p-4 hero-gradient text-white">
          <p className="text-[11px] font-bold text-sky-100">{t('إجمالي عمولات مؤتمن المحصّلة', 'Collected App Fees')}</p>
          <p className="text-2xl font-black mt-0.5">{formatCurrency(totalCollectedFees, lang)}</p>
        </div>
      </div>

      {/* InstaPay Verification Queue */}
      <section className="motaman-card p-4 space-y-3">
        <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          {t(`مدفوعات إنستاباي بانتظار المراجعة وفك الحظر (${pendingTxs.length})`, `Pending InstaPay Verifications (${pendingTxs.length})`)}
        </h2>
        {pendingTxs.length === 0 ? (
          <p className="text-xs text-slate-500">{t('لا توجد إشعارات دفع معلقة حالياً.', 'No pending payment proofs.')}</p>
        ) : (
          pendingTxs.map((tx) => (
            <div key={tx.id} className="rounded-2xl bg-amber-50 border border-amber-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black text-amber-900">{tx.merchantName} — {tx.title}</p>
                <p className="text-xs text-amber-800">
                  {t('مرجع InstaPay:', 'InstaPay Ref:')} <strong>{tx.feePaidRef}</strong> • {formatCurrency(tx.appFee, lang)}
                </p>
              </div>
              <button
                onClick={() => handleVerifyAndUnblock(tx.id, tx.merchantId, tx.merchantName)}
                className="motaman-btn-primary py-2 px-4 text-xs"
              >
                <Unlock className="w-3.5 h-3.5" />
                {t('اعتماد الدفع وفك الحظر', 'Verify & Unblock')}
              </button>
            </div>
          ))
        )}
      </section>

      {/* Unpaid Fees / 2-day Block Actions */}
      <section className="motaman-card p-4 space-y-3">
        <h2 className="text-base font-black text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
          {t(`صفقات غير مسددة الرسوم (${unpaidTxs.length})`, `Unpaid App Fees (${unpaidTxs.length})`)}
        </h2>
        {unpaidTxs.map((tx) => (
          <div key={tx.id} className="rounded-2xl bg-rose-50/70 border border-rose-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-rose-900">{tx.merchantName} — {tx.title}</p>
              <p className="text-xs text-rose-700">
                {t('الرسوم المستحقة:', 'Fee Due:')} <strong>{formatCurrency(tx.appFee, lang)}</strong> • {tx.createdAt.slice(0, 10)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ContactButtons phone={tx.counterpartyPhone} compact />
              <button
                onClick={() => handleWarnAndBlockMerchant(tx.merchantId, tx.merchantName, tx.appFee)}
                className="motaman-btn-danger text-xs"
              >
                <Ban className="w-3.5 h-3.5" />
                {t('إنذار وحظر التاجر', 'Warn & Block')}
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* All Merchants Blocking Control */}
      <section className="motaman-card p-4 space-y-3">
        <h2 className="text-base font-black text-motaman-900">
          {t('حالة جميع التجار المسجلين', 'All Registered Merchants Status')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {db.merchants.map((m) => (
            <div key={m.id} className="rounded-2xl border border-motaman-100 p-3 flex items-center justify-between gap-2 bg-motaman-50/30">
              <div className="min-w-0">
                <p className="text-xs font-black text-motaman-900 truncate">{m.name}</p>
                <p className="text-[11px] text-slate-500">{m.primaryPhone} • {m.zone}</p>
              </div>
              {m.isBlocked ? (
                <button
                  onClick={() => handleUnblockManual(m.id, m.name)}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1.5 text-[11px] font-bold"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  {t('فك الحظر', 'Unblock')}
                </button>
              ) : (
                <button
                  onClick={() => handleWarnAndBlockMerchant(m.id, m.name, m.unpaidFeeAmount || 250)}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 px-3 py-1.5 text-[11px] font-bold"
                >
                  <Ban className="w-3.5 h-3.5" />
                  {t('حظر', 'Block')}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Editable App Fee Brackets Table */}
      <section className="motaman-card p-4 space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
            <Edit3 className="w-4.5 h-4.5 text-motaman-600" />
            {t('جدول شرائح رسوم تطبيق مؤتمن (قابل للتعديل)', 'Mo’taman App Fee Brackets (Editable)')}
          </h2>
        </div>
        <table className="w-full text-xs text-start min-w-[420px]">
          <thead>
            <tr className="bg-motaman-50 text-motaman-900 font-extrabold">
              <th className="p-2.5 text-start rounded-s-xl">{t('قيمة الصفقة (ج.م)', 'Transaction Value (EGP)')}</th>
              <th className="p-2.5 text-start rounded-e-xl">{t('رسوم التطبيق (ج.م)', 'App Fee (EGP)')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-motaman-100">
            {db.feeBrackets.map((b) => (
              <tr key={b.id}>
                <td className="p-2.5 font-bold text-slate-700">{t(b.labelAr, b.labelEn)}</td>
                <td className="p-2.5">
                  <input
                    type="number"
                    className="motaman-input max-w-[140px] py-1.5 text-xs font-black text-motaman-800"
                    value={b.fee}
                    onChange={(e) => handleEditFeeBracket(b.id, Number(e.target.value) || 0)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
