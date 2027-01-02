import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  X,
  BookOpen,
  CheckCircle2,
  Lock,
  Bell,
  FileSpreadsheet,
  Users,
  Percent
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: 'terms' | 'fees';
}

export const TermsModal: React.FC<TermsModalProps> = ({ open, onClose, initialTab = 'terms' }) => {
  const { db, t } = useApp();
  const [tab, setTab] = useState<'terms' | 'fees'>(initialTab);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const items = [
    {
      icon: Users,
      arTitle: '1. التسجيل والخصوصية التامة',
      enTitle: '1. Registration & Complete Privacy',
      arBody:
        'يُسجل كل تاجر أو عميل بالاسم وكلمة المرور وسؤال الأمان والصورة الشخصية والهاتف. لا يمكن لأي تاجر رؤية محادثات أو حسابات تاجر آخر — كل مستخدم يرى أعماله فقط.',
      enBody:
        'Every merchant or customer registers with name, password, security question, photo, and phone numbers. Merchants can never see another merchant’s chats or financial transactions.'
    },
    {
      icon: ShieldCheck,
      arTitle: '2. رسوم التطبيق، إنستاباي وفتح بيانات التاجر',
      enTitle: '2. App Fees, InstaPay & Contact Unlock Policy',
      arBody:
        'تُحتسب رسوم التطبيق تلقائياً حسب شريحة قيمة الصفقة وتُحوّل إلى أرقام حساب المالك (01273511115 / 01117372333). قبل ظهور بيانات التواصل الكاملة للتاجر الآخر، يوافق التاجر على العمولة ويُرسل رقم عملية إنستاباي؛ وبعد موافقة المالك تظهر بيانات التاجر فوراً. وفي حالة الرفض أو عدم السداد يتم توجيه رسالة تحذير وحظر التاجر فوراً.',
      enBody:
        'App fees are calculated per transaction value tier and transferred to owner accounts (01273511115 / 01117372333). Before the counterparty merchant’s contact details unlock, the merchant agrees and submits the InstaPay transaction reference; once approved by the owner, full details appear. Refusal or non-payment results in immediate warning and blocking.'
    },
    {
      icon: Lock,
      arTitle: '3. كشف تقليل قيمة الصفقات',
      enTitle: '3. Under-Reported Sales Detection',
      arBody:
        'يراقب النظام الذكي القيم المدخلة للشقق والسيارات والفيلات والأراضي والموبايلات والملابس مقارنة بمتوسط السوق لحماية العدالة التجارية ورسوم التطبيق.',
      enBody:
        'Smart anomaly detection compares entered values for apartments, cars, villas, land, phones, and clothes against market benchmarks to protect fair fees.'
    },
    {
      icon: Bell,
      arTitle: '4. التنبيهات الصوتية والخلفية',
      enTitle: '4. Audio & Background Alerts',
      arBody:
        'يرسل التطبيق تنبيهات قبل 48 ساعة للتجار وقبل 24 ساعة للعملاء مع أصوات تنبيه واضحة، ورسائل ترحيب ودية كل 48 ساعة، و100 نصيحة سنوية متجددة.',
      enBody:
        'The app sends 48h reminders for merchants, 24h alerts for customers, warning sounds for overdue fees, friendly greetings every 48h, and 100 rotating annual tips.'
    },
    {
      icon: FileSpreadsheet,
      arTitle: '5. ملفات Excel والنسخ الاحتياطي',
      enTitle: '5. Excel Files & Backups',
      arBody:
        'كل شاشة داخل مؤتمن تتيح الإضافة والتعديل والحذف وتصدير واستيراد ملفات Excel بضغطة زر واحدة.',
      enBody:
        'Every screen supports Add, Edit, Delete, Export to Excel (.xlsx), and Import from Excel.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-motaman-100">
        <div className="hero-gradient px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {tab === 'fees' ? <Percent className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
            <div>
              <h2 className="font-extrabold text-base">
                {tab === 'fees'
                  ? t('رسوم تطبيق مؤتمن وسياسة التعاملات المالية', 'Mo’taman App Fees & Financial Policy')
                  : t('الشروط والأحكام وشرح استخدام مؤتمن', 'Terms, Conditions & How to Use')}
              </h2>
              <p className="text-[11px] text-sky-100">
                {t('دليل الاستخدام والعمولات الرسمية المعتمدة', 'Official usage guide & fee tiers')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 bg-motaman-50/50 border-b border-motaman-100 flex gap-2 pb-3">
          <button
            type="button"
            onClick={() => setTab('fees')}
            className={`flex-1 rounded-full py-2 text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'fees'
                ? 'bg-motaman-600 text-white shadow'
                : 'bg-white border border-motaman-200 text-motaman-800'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            {t('رسوم التطبيق (App Fees)', 'App Fees Schedule')}
          </button>
          <button
            type="button"
            onClick={() => setTab('terms')}
            className={`flex-1 rounded-full py-2 text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'terms'
                ? 'bg-motaman-600 text-white shadow'
                : 'bg-white border border-motaman-200 text-motaman-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {t('الشروط وشرح البرنامج', 'Terms & Guide')}
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {tab === 'fees' ? (
            <>
              <div className="rounded-2xl bg-motaman-50 border border-motaman-200 p-3 text-xs text-motaman-900 space-y-1">
                <p className="font-black">
                  {t('أرقام تحويل عمولة التطبيق (إنستاباي / محفظة مالك التطبيق):', 'Official InstaPay / Owner Transfer Accounts:')}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {db.ownerBankAccounts.map((acc) => (
                    <span
                      key={acc}
                      className="rounded-full bg-white border border-motaman-300 px-3 py-1 font-black tracking-wider text-motaman-800"
                    >
                      {acc}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-slate-600 pt-1">
                  {t(
                    'قبل إظهار بيانات التواصل الكاملة للتاجر الآخر في صفقة بيع أو شراء، يُعرض مبلغ العمولة المطلوب؛ وبعد تحويلها وإرسال رقم عملية إنستاباي وموافقة المالك تظهر بيانات التاجر فوراً.',
                    'Before revealing the counterparty merchant’s contact info in a trade, the required fee is shown. Once transferred via InstaPay and approved by the owner, details unlock immediately.'
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-motaman-200 overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="hero-gradient text-white font-extrabold">
                      <th className="p-2.5 text-start">
                        {t('قيمة الصفقة (ج.م)', 'Transaction value (EGP)')}
                      </th>
                      <th className="p-2.5 text-start">
                        {t('رسوم التطبيق (ج.م)', 'App fee (EGP)')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-motaman-100">
                    {db.feeBrackets.map((b, i) => (
                      <tr key={b.id} className={i % 2 === 0 ? 'bg-white' : 'bg-motaman-50/50'}>
                        <td className="p-2.5 font-bold text-slate-800">{t(b.labelAr, b.labelEn)}</td>
                        <td className="p-2.5 font-black text-motaman-700">
                          {b.fee.toLocaleString('en-US')} {t('ج.م', 'EGP')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-[11px] font-bold text-rose-800">
                {t(
                  '⚠️ تنبيه هام: في صفقات العميل ↔ التاجر تُقسم العمولة مناصفة (50/50). أما عدم سداد العمولة أو رفضها فيؤدي لإرسال تحذير وحظر الحساب فوراً.',
                  '⚠️ Important: Customer ↔ Merchant deals split fees 50/50. Refusing or failing to pay the app fee triggers an immediate warning and account block.'
                )}
              </div>
            </>
          ) : (
            <>
              {items.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-motaman-50/70 border border-motaman-100 p-3.5 flex gap-3"
                  >
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-white border border-motaman-200 flex items-center justify-center text-motaman-600">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-motaman-900">
                        {t(item.arTitle, item.enTitle)}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {t(item.arBody, item.enBody)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>
                  {t(
                    'باختيارك الموافقة، فإنك تقر بصحة البيانات المسجلة والالتزام بدفع رسوم التطبيق المقررة وإدارة حساباتك بشفافية.',
                    'By agreeing, you confirm the accuracy of your details and agree to transparent reporting and timely payment of applicable app fees.'
                  )}
                </span>
              </div>

              {/* Also display exact App Fees table right inside Terms tab */}
              <div className="rounded-2xl border border-motaman-200 overflow-hidden mt-2">
                <div className="hero-gradient px-3.5 py-2 text-white text-xs font-black">
                  {t('جدول رسوم التطبيق (لكل بند في المعاملة المالية)', 'App fees (For each item in a financial transaction)')}
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-motaman-50 text-motaman-900 font-extrabold">
                      <th className="p-2 text-start">{t('قيمة الصفقة (ج.م)', 'Transaction value (EGP)')}</th>
                      <th className="p-2 text-start">{t('رسوم التطبيق (ج.م)', 'App fee (EGP)')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-motaman-100">
                    {db.feeBrackets.map((b, i) => (
                      <tr key={b.id} className={i % 2 === 0 ? 'bg-white' : 'bg-motaman-50/40'}>
                        <td className="p-2 font-bold text-slate-800">{t(b.labelAr, b.labelEn)}</td>
                        <td className="p-2 font-black text-motaman-700">
                          {b.fee.toLocaleString('en-US')} {t('ج.م', 'EGP')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-motaman-100 bg-motaman-50/50 flex justify-end">
          <button onClick={onClose} className="motaman-btn-primary px-6 py-2.5">
            {t('فهمت وموافق', 'I Understand & Agree')}
          </button>
        </div>
      </div>
    </div>
  );
};
