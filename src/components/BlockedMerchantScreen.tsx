import React, { useState } from 'react';
import { ShieldAlert, Send, CheckCircle2, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactButtons } from './ContactButtons';

export const BlockedMerchantScreen: React.FC = () => {
  const { db, updateDb, user, logout, t, addAlert, toast } = useApp();
  const [refCode, setRefCode] = useState('');
  const [amount, setAmount] = useState('250');
  const [sent, setSent] = useState(false);

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refCode.trim()) return;
    addAlert({
      titleAr: `💳 إثبات دفع إنستاباي من ${user?.name}`,
      titleEn: `💳 InstaPay Payment Proof from ${user?.name}`,
      bodyAr: `المرجع: ${refCode.trim()} — المبلغ: ${amount} ج.م. برجاء المراجعة وفك الحظر.`,
      bodyEn: `Ref: ${refCode.trim()} — Amount: ${amount} EGP. Please verify and unblock.`,
      severity: 'info',
      sound: 'chime',
      recipientName: 'Ashraf Salah (Owner)',
      category: 'fee'
    });
    updateDb((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.ownerId === user?.id && tx.feeStatus === 'unpaid'
          ? { ...tx, feeStatus: 'pending_verification', feePaidRef: refCode.trim(), feeSubmittedAt: new Date().toISOString() }
          : tx
      )
    }));
    setSent(true);
    toast(t('تم إرسال إشعار الدفع لمالك التطبيق بنجاح!', 'Payment notice sent to the app owner!'), 'success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-motaman-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl border border-rose-200 p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <ShieldAlert className="w-9 h-9" />
        </div>
        <h1 className="text-xl font-black text-rose-800">
          {t('الحساب موقوف مؤقتاً', 'Account Temporarily Blocked')}
        </h1>
        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
          {user?.blockReason ||
            t(
              'لم يتم سداد رسوم تطبيق مؤتمن خلال يومين من إتمام الصفقة. برجاء تحويل الرسوم على أحد أرقام المالك التالية ثم إرسال مرجع الدفع (InstaPay).',
              'App fee was not paid within 2 days of deal completion. Please transfer to one of the owner accounts below and submit your InstaPay reference.'
            )}
        </p>

        <div className="mt-4 rounded-2xl bg-motaman-50 border border-motaman-200 p-3 space-y-1.5">
          <p className="text-[11px] font-bold text-motaman-700">
            {t('حسابات التحويل المعتمدة (إنستاباي / محفظة):', 'Official Transfer Accounts (InstaPay / Wallet):')}
          </p>
          {db.ownerBankAccounts.map((acc) => (
            <div key={acc} className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-motaman-100">
              <span className="font-black text-motaman-900 tracking-wider">{acc}</span>
              <ContactButtons phone={acc} compact message={`تم تحويل رسوم مؤتمن - ${user?.name}`} />
            </div>
          ))}
        </div>

        {sent ? (
          <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 text-xs font-bold flex flex-col items-center gap-2">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            <span>
              {t(
                'تم إرسال تأكيد الدفع للمالك Ashraf Salah. سيتم فك الحظر فور التحقق من التحويل.',
                'Payment confirmation sent to owner Ashraf Salah. Your account will be unblocked once verified.'
              )}
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmitProof} className="mt-4 space-y-2.5 text-start">
            <div>
              <label className="motaman-label">{t('مرجع تحويل InstaPay / رقم العملية', 'InstaPay Reference Number')}</label>
              <input
                className="motaman-input"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder="INSTA-123456"
                required
              />
            </div>
            <div>
              <label className="motaman-label">{t('المبلغ المحول (ج.م)', 'Amount Paid (EGP)')}</label>
              <input
                type="number"
                className="motaman-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="motaman-btn-primary w-full py-3">
              <Send className="w-4 h-4" />
              <span>{t('إرسال إشعار الدفع للمالك', 'Notify Owner of Payment')}</span>
            </button>
          </form>
        )}

        <button onClick={logout} className="motaman-btn-secondary mt-4 w-full py-2.5 text-xs">
          <LogOut className="w-3.5 h-3.5" />
          <span>{t('تسجيل خروج', 'Sign Out')}</span>
        </button>
      </div>
    </div>
  );
};
