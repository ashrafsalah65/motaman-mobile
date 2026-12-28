import React from 'react';
import { CalendarClock, AlertTriangle, CheckCircle2, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactButtons } from '../components/ContactButtons';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { daysUntil, formatCurrency } from '../lib/contact';
import { playFriendlyChime, playWarningSound } from '../lib/audio';

export const TodayPage: React.FC = () => {
  const { db, lang, t, user, isOwner, toast } = useApp();

  const visibleMerchants = isOwner
    ? db.merchants
    : db.merchants.filter((m) => m.ownerUserId === user?.id || m.id === user?.merchantId);

  const totalOwedToYou = visibleMerchants.reduce((s, m) => s + m.balanceOwedToYou, 0);
  const totalYouOwe = visibleMerchants.reduce((s, m) => s + m.balanceYouOwe, 0);

  const exportRows = visibleMerchants.map((m) => ({
    Merchant: m.name,
    Trade: m.tradeName,
    Phone: m.primaryPhone,
    OwedToYou: m.balanceOwedToYou,
    YouOwe: m.balanceYouOwe,
    NextDueDate: m.nextDueDate || '-',
    DaysRemaining: daysUntil(m.nextDueDate) ?? '-'
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-motaman-600" />
            {t('موقف التجار اليوم', 'Today — Merchants Position')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              'آخر موقف مالي: من له أموال، من عليه أموال، المدة المتبقية للسداد، وأزرار واتساب واتصال فوري.',
              'Latest status: owed to you, you owe, time left to pay, plus WhatsApp & Call buttons.'
            )}
          </p>
        </div>
        <ExcelToolbar fileName="motaman-today-positions" rows={exportRows} />
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="motaman-card p-4 border-emerald-200 bg-emerald-50/50 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-700">{t('إجمالي الأموال لك', 'Total Owed to You')}</p>
            <p className="text-xl font-black text-emerald-900 mt-1">{formatCurrency(totalOwedToYou, lang)}</p>
          </div>
          <ArrowDownLeft className="w-8 h-8 text-emerald-600" />
        </div>
        <div className="motaman-card p-4 border-rose-200 bg-rose-50/50 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-rose-700">{t('إجمالي الأموال عليك', 'Total You Owe')}</p>
            <p className="text-xl font-black text-rose-900 mt-1">{formatCurrency(totalYouOwe, lang)}</p>
          </div>
          <ArrowUpRight className="w-8 h-8 text-rose-600" />
        </div>
        <div className="motaman-card p-4 border-motaman-200 bg-motaman-50/50 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-motaman-700">{t('صافي الموقف اليوم', 'Net Today Position')}</p>
            <p className="text-xl font-black text-motaman-900 mt-1">
              {formatCurrency(totalOwedToYou - totalYouOwe, lang)}
            </p>
          </div>
          <button
            onClick={() => {
              const hasLate = visibleMerchants.some((m) => (daysUntil(m.nextDueDate) ?? 99) < 0);
              if (hasLate) {
                playWarningSound();
                toast(t('تم تشغيل صوت إنذار للمتأخرات!', 'Overdue warning sound played!'), 'warning');
              } else {
                playFriendlyChime();
                toast(t('جميع الحسابات في الموعد المحدد', 'All payments on schedule'), 'success');
              }
            }}
            className="motaman-btn-secondary py-2 px-3 text-xs"
          >
            {t('فحص الصوت', 'Test Alert')}
          </button>
        </div>
      </div>

      {/* Merchants List */}
      <div className="space-y-3">
        {visibleMerchants.map((m) => {
          const days = daysUntil(m.nextDueDate);
          const isOverdue = days !== null && days < 0;
          const isSoon = days !== null && days >= 0 && days <= 2;

          return (
            <div
              key={m.id}
              className={`motaman-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-s-4 ${
                isOverdue
                  ? 'border-s-rose-500'
                  : isSoon
                  ? 'border-s-amber-500'
                  : 'border-s-emerald-500'
              }`}
            >
              <div className="flex items-start gap-3">
                <img
                  src={m.photo || './assets/merchant.jpg'}
                  alt={m.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-motaman-100 shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-black text-motaman-900">{m.name}</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-motaman-50 text-motaman-700 border border-motaman-100">
                      {m.zone}
                    </span>
                    {m.isBlocked && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        {t('محظور', 'Blocked')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{m.tradeName} • {m.primaryPhone}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-bold">
                    {m.balanceOwedToYou > 0 && (
                      <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        {t('لك عنده:', 'Owed to you:')} {formatCurrency(m.balanceOwedToYou, lang)}
                      </span>
                    )}
                    {m.balanceYouOwe > 0 && (
                      <span className="text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
                        {t('عليك له:', 'You owe:')} {formatCurrency(m.balanceYouOwe, lang)}
                      </span>
                    )}
                    {days !== null && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
                          isOverdue
                            ? 'bg-rose-100 text-rose-800'
                            : isSoon
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {isOverdue || isSoon ? (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        {isOverdue
                          ? t(`متأخر ${Math.abs(days)} يوم`, `${Math.abs(days)}d overdue`)
                          : days === 0
                          ? t('مستحق اليوم', 'Due today')
                          : t(`متبقي ${days} يوم`, `${days}d remaining`)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                <ContactButtons
                  phone={m.primaryPhone}
                  name={m.name}
                  merchantIdForShortcut={m.id}
                  message={t(
                    `مرحباً ${m.name}، تذكير ودي من تطبيق مؤتمن بخصوص الحساب المستحق.`,
                    `Hello ${m.name}, friendly reminder from Mo'taman regarding the scheduled payment.`
                  )}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
