import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  BookOpen,
  CheckCircle2,
  Lock,
  Bell,
  FileSpreadsheet,
  Users
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ open, onClose }) => {
  const { t } = useApp();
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
      arTitle: '2. رسوم التطبيق والشفافية',
      enTitle: '2. App Fees & Transparency',
      arBody:
        'تُحتسب رسوم التطبيق تلقائياً حسب شرائح قيمة الصفقة وتُحوّل إلى أرقام حساب المالك (01273511115 / 01117372333) خلال يومين من إتمام الصفقة. وفي صفقات العميل ↔ التاجر تُقسَّم العمولة مناصفة 50/50.',
      enBody:
        'App fees are automatically calculated per transaction value tier and transferred to the owner accounts (01273511115 / 01117372333) within 2 days. Customer ↔ Merchant fees are split 50/50.'
    },
    {
      icon: Lock,
      arTitle: '3. كشف تقليل قيمة الصفقات',
      enTitle: '3. Under-Reported Sales Detection',
      arBody:
        'يراقب النظام الذكي القيم المدخلة للشقق والسيارات والفيلات والأراضي والموبايلات والملابس مقارنة بمتوسط السوق لتنبيه المالك وحماية العدالة التجارية.',
      enBody:
        'Smart anomaly detection compares entered values for apartments, cars, villas, land, phones, and clothes against market benchmarks to alert the owner.'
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
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden border border-motaman-100">
        <div className="hero-gradient px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5" />
            <div>
              <h2 className="font-extrabold text-base">
                {t('الشروط والأحكام وشرح استخدام مؤتمن', 'Terms, Conditions & How to Use')}
              </h2>
              <p className="text-[11px] text-sky-100">
                {t('دليل الاستخدام السريع للبرنامج', 'Quick guide to using Mo’taman')}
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

        <div className="p-5 overflow-y-auto space-y-3">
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
