import React from 'react';
import { Bell, CheckCheck, Volume2, Sparkles, HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { playFriendlyChime, playWarningSound } from '../lib/audio';

export const AlertsPage: React.FC = () => {
  const {
    db,
    t,
    markAlertRead,
    markAllAlertsRead,
    sendFriendly48hBroadcast,
    sendNextRotatingTip
  } = useApp();

  const rows = db.alerts.map((a) => ({
    Title: a.titleEn,
    Body: a.bodyEn,
    Recipient: a.recipientName,
    Severity: a.severity,
    Category: a.category,
    Read: a.read ? 'Yes' : 'No',
    Date: a.createdAt
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-motaman-600" />
            {t('مركز التنبيهات والأصوات', 'Alerts & Sound Center')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              'نظام تنبيهات مشابه لنظام خدمة عملاء مطار القاهرة + 100 إشعار سنوي متجدد ورسالة ترحيب كل 48 ساعة.',
              'Cairo Airport style alerts hub + 100 rotating annual tips & 48h friendly welcome messages.'
            )}
          </p>
        </div>
        <ExcelToolbar fileName="motaman-alerts" rows={rows} />
      </div>

      {/* Control Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button onClick={markAllAlertsRead} className="motaman-btn-secondary py-2.5 text-xs">
          <CheckCheck className="w-4 h-4" />
          {t('تحديد الكل كمقروء', 'Mark All Read')}
        </button>
        <button onClick={sendFriendly48hBroadcast} className="motaman-btn-primary py-2.5 text-xs">
          <HeartHandshake className="w-4 h-4" />
          {t('إرسال تحية 48 ساعة', 'Send 48h Greeting')}
        </button>
        <button onClick={sendNextRotatingTip} className="motaman-btn-secondary py-2.5 text-xs">
          <Sparkles className="w-4 h-4" />
          {t(`نصيحة (${db.rotatingNoticeIndex % 100 + 1}/100)`, `Tip (${db.rotatingNoticeIndex % 100 + 1}/100)`)}
        </button>
        <div className="flex gap-1.5">
          <button
            onClick={() => playWarningSound()}
            className="flex-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 py-2 hover:bg-rose-100"
          >
            <Volume2 className="w-3.5 h-3.5" />
            {t('إنذار', 'Alarm')}
          </button>
          <button
            onClick={() => playFriendlyChime()}
            className="flex-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[11px] font-bold flex items-center justify-center gap-1 py-2 hover:bg-sky-100"
          >
            <Volume2 className="w-3.5 h-3.5" />
            {t('تذكير', 'Chime')}
          </button>
        </div>
      </div>

      {/* Offline note */}
      <div className="rounded-2xl bg-motaman-50 border border-motaman-200 p-3 text-xs text-motaman-800 font-semibold">
        {t(
          '📲 عند تثبيت نسخة Android APK / iOS، يتم جدولة الإشعارات عبر Capacitor Local Notifications لتصل للتاجر حتى لو كان هاتفك مغلقاً.',
          '📲 On Android APK / iOS builds, notifications use Capacitor Local Notifications so merchant alerts arrive natively even when your phone is switched off.'
        )}
      </div>

      {/* Alerts Feed */}
      <div className="space-y-2.5">
        {db.alerts.map((a) => {
          const style =
            a.severity === 'urgent'
              ? 'border-s-rose-500 bg-rose-50/40'
              : a.severity === 'warning'
              ? 'border-s-amber-500 bg-amber-50/40'
              : a.severity === 'friendly'
              ? 'border-s-emerald-500 bg-emerald-50/40'
              : 'border-s-motaman-500 bg-white';
          return (
            <div
              key={a.id}
              onClick={() => markAlertRead(a.id)}
              className={`motaman-card p-4 border-s-4 cursor-pointer transition-all ${style} ${
                a.read ? 'opacity-75' : 'ring-1 ring-motaman-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-black text-motaman-900">
                    {t(a.titleAr, a.titleEn)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{t(a.bodyAr, a.bodyEn)}</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-2">
                    {t('المستلم:', 'To:')} {a.recipientName} • {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                {!a.read && (
                  <span className="shrink-0 w-2.5 h-2.5 rounded-full bg-rose-500 mt-1.5" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
