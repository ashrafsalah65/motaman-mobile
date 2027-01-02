import React from 'react';
import {
  Users,
  FileText,
  PlusCircle,
  ClipboardList,
  MessageSquare,
  MapPin,
  Star,
  Share2,
  Search,
  Package,
  Building2,
  Truck,
  Landmark,
  ShieldAlert,
  Store,
  Plane,
  PhoneCall,
  BookOpen,
  Megaphone,
  HelpCircle,
  ShieldCheck,
  FileSpreadsheet,
  ShoppingBag,
  Sparkles,
  Download,
  TrendingUp,
  Bell,
  Tags,
  Percent
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RouteId } from '../types';
import { formatCurrency, shareApp } from '../lib/contact';

export const HomePage: React.FC = () => {
  const {
    db,
    lang,
    t,
    user,
    isOwner,
    setRoute,
    toast,
    merchantCount,
    customerCount,
    unreadAlertsCount,
    sendFriendly48hBroadcast
  } = useApp();

  // Privacy-scoped transactions count
  const visibleTx = isOwner
    ? db.transactions
    : db.transactions.filter(
        (tx) => tx.ownerId === user?.id || tx.merchantId === user?.merchantId
      );

  const owedToYou = visibleTx
    .filter((tx) => tx.direction === 'owed_to_you')
    .reduce((sum, tx) => sum + tx.remainingAmount, 0);
  const youOwe = visibleTx
    .filter((tx) => tx.direction === 'you_owe')
    .reduce((sum, tx) => sum + tx.remainingAmount, 0);
  const flaggedCount = db.transactions.filter((tx) => tx.isUnderReported).length;

  const primaryButtons: {
    id: RouteId | 'share';
    ar: string;
    en: string;
    descAr: string;
    descEn: string;
    icon: React.ComponentType<any>;
    color: string;
    badge?: number;
  }[] = [
    { id: 'merchants', ar: 'مجموعة التجار', en: 'Merchants Group', descAr: 'إدارة حتى 1000 تاجر', descEn: 'Up to 1,000 merchants', icon: Users, color: 'from-motaman-600 to-motaman-500' },
    { id: 'statement', ar: 'كشف الحساب', en: 'Account Statement', descAr: 'لك / عليك ومواعيد السداد', descEn: 'Ledger & due dates', icon: FileText, color: 'from-sky-600 to-sky-500' },
    { id: 'transactions', ar: 'جديد (صفقة / شراكة)', en: 'New Deal / Partner', descAr: 'إضافة تاجر وتنبيه 48س', descEn: 'Deals, bank & 48h alert', icon: PlusCircle, color: 'from-indigo-600 to-motaman-500' },
    { id: 'tasks', ar: 'المهام', en: 'Tasks', descAr: 'بيع، مرتجع، استيراد وتصدير', descEn: 'Sales, returns, import/export', icon: ClipboardList, color: 'from-cyan-600 to-sky-500' },
    { id: 'chat', ar: 'المحادثات', en: 'Chat', descAr: 'صوت، صور، ملفات ومقالات', descEn: 'Voice, files & notices', icon: MessageSquare, color: 'from-emerald-600 to-teal-500' },
    { id: 'sources', ar: 'مصادر البضائع', en: 'Goods Sources', descAr: 'بحري، قبلي، والخارج', descEn: 'Delta, Upper Egypt & abroad', icon: MapPin, color: 'from-blue-700 to-blue-500' },
    { id: 'preferences', ar: 'المفضلة (6 أشهر)', en: 'Preferences', descAr: 'أفضل تاجر تعاملت معه', descEn: 'Best merchant (6 mo)', icon: Star, color: 'from-amber-500 to-orange-500' },
    { id: 'share', ar: 'مشاركة التطبيق', en: 'Share App', descAr: 'أرسل مؤتمن لشركائك', descEn: 'Invite merchants & buyers', icon: Share2, color: 'from-violet-600 to-indigo-500' },
    { id: 'search', ar: 'بحث شامل', en: 'Global Search', descAr: 'بالاسم، الهاتف أو العنوان', descEn: 'By name, phone or address', icon: Search, color: 'from-slate-700 to-motaman-700' },
    { id: 'trade_types', ar: 'أنواع تجارة إضافية', en: 'Add Trade Types', descAr: 'أضف نشاطك التجاري بحرية', descEn: 'Add custom trade categories', icon: Tags, color: 'from-teal-600 to-emerald-500' }
  ];

  const allModuleTiles: {
    id: RouteId;
    ar: string;
    en: string;
    icon: React.ComponentType<any>;
    accent: string;
    badge?: number;
    ownerOnly?: boolean;
  }[] = [
    { id: 'fees_policy', ar: 'رسوم التطبيق والسياسة', en: 'App Fees & Policy', icon: Percent, accent: 'bg-gradient-to-l from-motaman-600 to-sky-600 text-white border-motaman-600' },
    { id: 'inventory', ar: 'المخزون والأرباح', en: 'Inventory & Profit', icon: Package, accent: 'bg-motaman-50 text-motaman-700 border-motaman-200' },
    { id: 'customers', ar: 'العملاء والتقسيط', en: 'Customers & Plans', icon: ShoppingBag, accent: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'distinguished', ar: 'التجار المتميزون (500)', en: 'Distinguished (500)', icon: Star, accent: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'branches', ar: 'فتح فرع جديد', en: 'New Branch', icon: Building2, accent: 'bg-sky-50 text-sky-700 border-sky-200' },
    { id: 'transport_plan', ar: 'النقل والتحميل', en: 'Transport & Loading', icon: Truck, accent: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { id: 'services', ar: 'البنوك والدولار والبورصة', en: 'Banks, FX & Stock', icon: Landmark, accent: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'markets', ar: 'أسواق إضافية', en: 'Additional Markets', icon: Store, accent: 'bg-teal-50 text-teal-700 border-teal-200' },
    { id: 'travel', ar: 'النقل والسفر والقطارات', en: 'Transport & Travel', icon: Plane, accent: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    { id: 'emergency', ar: 'أرقام الطوارئ', en: 'Emergency Numbers', icon: PhoneCall, accent: 'bg-rose-50 text-rose-700 border-rose-200' },
    { id: 'guidance', ar: 'إرشادات إدارة التجارة', en: 'Business Guidance', icon: BookOpen, accent: 'bg-violet-50 text-violet-700 border-violet-200' },
    { id: 'promotions', ar: 'الدعاية والعروض', en: 'Promotions & Ads', icon: Megaphone, accent: 'bg-pink-50 text-pink-700 border-pink-200' },
    { id: 'excel_hub', ar: 'مركز ملفات Excel', en: 'Excel Files Hub', icon: FileSpreadsheet, accent: 'bg-emerald-600 text-white border-emerald-600' },
    { id: 'terms', ar: 'الشروط وشرح البرنامج', en: 'Terms & Guide', icon: BookOpen, accent: 'bg-slate-100 text-slate-800 border-slate-200' },
    // Strictly hidden from everyone except the App Owner (Ashraf Salah)
    { id: 'inquiries', ar: 'الاستعلامات والمتأخرين', en: 'Inquiries', icon: HelpCircle, accent: 'bg-orange-50 text-orange-700 border-orange-200', ownerOnly: true },
    { id: 'fraud_detector', ar: 'كشف تقليل المبيعات', en: 'Under-Report Detector', icon: ShieldAlert, accent: 'bg-red-50 text-red-700 border-red-200', badge: flaggedCount || undefined, ownerOnly: true },
    { id: 'owner', ar: 'شاشة المالك والحظر', en: 'Owner & Blocking', icon: ShieldCheck, accent: 'bg-motaman-900 text-white border-motaman-900', ownerOnly: true }
  ];

  const moduleTiles = allModuleTiles.filter((tile) => !tile.ownerOnly || isOwner);

  const handlePrimaryClick = async (id: RouteId | 'share') => {
    if (id === 'share') {
      const ok = await shareApp(lang);
      if (ok) toast(t('تم نسخ / مشاركة رابط تطبيق مؤتمن بنجاح!', 'Mo’taman app link shared/copied!'), 'success');
      return;
    }
    setRoute(id);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-[2rem] hero-gradient p-5 sm:p-7 text-white shadow-xl shadow-motaman-900/20">
        <img
          src="./assets/market.jpg"
          alt="Market"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 text-[11px] font-bold mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-200" />
              <span>{t('لوحة التحكم الرئيسية — مؤتمن', "Mo'taman Main Dashboard")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t(`أهلاً بك، ${user?.name}`, `Welcome, ${user?.name}`)}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 mt-1 max-w-xl">
              {isOwner
                ? t(
                    'صلاحية المالك الكاملة مفعّلة: متابعة كل التجار، رسوم إنستاباي، وكشف الصفقات المخالفة.',
                    'Full owner visibility active: track all merchants, InstaPay fees & under-reported sales.'
                  )
                : t(
                    'وضع الخصوصية الكاملة مفعّل: بياناتك ومحادثاتك وحساباتك مرئية لك فقط ولا يراها أي تاجر آخر.',
                    'Strict privacy active: your chats, deals & finances are strictly private to your account.'
                  )}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => setRoute('today')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-motaman-800 px-4 py-2 text-xs font-extrabold shadow hover:bg-sky-50 active:scale-95 transition-all"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{t('موقف التجار اليوم', 'Today Positions')}</span>
              </button>
              <button
                onClick={() => sendFriendly48hBroadcast()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/30 text-white px-4 py-2 text-xs font-bold hover:bg-white/25 active:scale-95 transition-all"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{t('إرسال تحية 48 ساعة', 'Send 48h Greeting')}</span>
              </button>
            </div>
          </div>

          {/* Stats Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3 min-w-[130px]">
              <p className="text-[11px] text-sky-100 font-bold">{t('التجار المسجلون', 'Merchants')}</p>
              <p className="text-xl font-black mt-0.5">{merchantCount}</p>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3 min-w-[130px]">
              <p className="text-[11px] text-sky-100 font-bold">{t('العملاء المسجلون', 'Customers')}</p>
              <p className="text-xl font-black mt-0.5">{customerCount}</p>
            </div>
            <div className="rounded-2xl bg-emerald-400/20 backdrop-blur-md border border-emerald-200/30 p-3">
              <p className="text-[11px] text-emerald-100 font-bold">{t('أموال لك', 'Owed to You')}</p>
              <p className="text-base font-black mt-0.5">{formatCurrency(owedToYou, lang)}</p>
            </div>
            <div className="rounded-2xl bg-rose-400/20 backdrop-blur-md border border-rose-200/30 p-3">
              <p className="text-[11px] text-rose-100 font-bold">{t('أموال عليك', 'You Owe')}</p>
              <p className="text-base font-black mt-0.5">{formatCurrency(youOwe, lang)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main 9 Buttons */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-black text-motaman-900">
            {t('الأزرار الرئيسية', 'Main Actions')}
          </h2>
          {unreadAlertsCount > 0 && (
            <button
              onClick={() => setRoute('alerts')}
              className="text-xs font-extrabold text-rose-600 bg-rose-50 border border-rose-200 rounded-full px-3 py-1"
            >
              {t(`${unreadAlertsCount} تنبيه غير مقروء`, `${unreadAlertsCount} unread alerts`)}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
          {primaryButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.id}
                onClick={() => handlePrimaryClick(btn.id)}
                className="motaman-card-hover p-3.5 sm:p-4 flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 text-center sm:text-start group"
              >
                <div
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${btn.color} text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0 w-full">
                  <p className="text-xs sm:text-sm font-black text-motaman-900 leading-snug">
                    {t(btn.ar, btn.en)}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 font-semibold leading-tight mt-0.5">
                    {t(btn.descAr, btn.descEn)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* All Modules Grid */}
      <section>
        <h2 className="text-base sm:text-lg font-black text-motaman-900 mb-3">
          {t('جميع خدمات وأقسام مؤتمن', 'All Mo’taman Modules & Services')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {moduleTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                onClick={() => setRoute(tile.id)}
                className={`relative rounded-3xl border p-4 flex flex-col items-start gap-2.5 text-start transition-all hover:shadow-md active:scale-[0.98] ${tile.accent}`}
              >
                {tile.badge !== undefined && (
                  <span className="absolute top-3 end-3 rounded-full bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 shadow">
                    {tile.badge}
                  </span>
                )}
                <Icon className="w-6 h-6" />
                <span className="text-xs sm:text-sm font-extrabold leading-tight">
                  {t(tile.ar, tile.en)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Official Downloads Card right below main screen */}
      <section className="motaman-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-l from-motaman-50 to-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-black text-motaman-900">
              {t('إجمالي التحميلات الرسمية لتطبيق مؤتمن', 'Official Mo’taman App Downloads')}
            </p>
            <p className="text-xs text-slate-500">
              {t('يعمل على أندرويد (APK / AAB) و iOS', 'Supports Android (APK / AAB) & iOS')}
            </p>
          </div>
        </div>
        <div className="text-center sm:text-end">
          <p className="text-2xl font-black text-emerald-600">
            {db.officialDownloads.toLocaleString()}
          </p>
          <p className="text-[11px] font-bold text-motaman-700">
            {t('تحميل رسمي موثق', 'Verified official downloads')}
          </p>
        </div>
      </section>
    </div>
  );
};
