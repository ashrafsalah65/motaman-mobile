import React from 'react';
import {
  Bell,
  CalendarClock,
  Globe,
  Home,
  LogOut,
  MessageSquare,
  Package,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  X,
  Download
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RouteId } from '../types';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    db,
    lang,
    setLang,
    t,
    user,
    isOwner,
    logout,
    route,
    setRoute,
    unreadAlertsCount,
    toasts,
    dismissToast
  } = useApp();

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const navItems: { id: RouteId; labelAr: string; labelEn: string; icon: React.ComponentType<any> }[] = [
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'Home', icon: Home },
    { id: 'today', labelAr: 'اليوم', labelEn: 'Today', icon: CalendarClock },
    { id: 'chat', labelAr: 'المحادثات', labelEn: 'Chat', icon: MessageSquare },
    { id: 'inventory', labelAr: 'المخزون', labelEn: 'Inventory', icon: Package },
    { id: isOwner ? 'owner' : 'services', labelAr: isOwner ? 'المالك' : 'الخدمات', labelEn: isOwner ? 'Owner' : 'Services', icon: ShieldCheck }
  ];

  const roleBadge =
    user?.role === 'owner'
      ? t('المالك', 'Owner')
      : user?.role === 'large_merchant'
      ? t('تاجر كبير', 'Large Merchant')
      : user?.role === 'small_merchant'
      ? t('تاجر صغير', 'Small Merchant')
      : t('عميل', 'Customer');

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-motaman-50/45 to-motaman-50">
      {/* Top Bar — Cairo Airport Customer Service style: Alerts right next to Language! */}
      <header className="sticky top-0 z-40 glass-white border-b border-motaman-100 shadow-sm safe-top">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {route !== 'home' ? (
              <button
                onClick={() => setRoute('home')}
                className="w-9 h-9 rounded-full bg-motaman-50 border border-motaman-200 text-motaman-700 flex items-center justify-center hover:bg-motaman-100 active:scale-95 transition-all shrink-0"
                title={t('العودة للرئيسية', 'Back to Home')}
              >
                <BackIcon className="w-4.5 h-4.5" />
              </button>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-white border border-motaman-200 shadow-sm flex items-center justify-center p-1 shrink-0">
                <img src="./assets/icon-192.png" alt="Mo'taman" className="w-9 h-9 object-contain" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-black text-motaman-900 truncate leading-tight">
                {t('مؤتمن', "Mo'taman")}
              </p>
              <p className="text-[10px] font-bold text-motaman-500 truncate">
                {user?.name} • {roleBadge}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Alerts Button (top next to language option, Cairo Airport CS style) */}
            <button
              onClick={() => setRoute('alerts')}
              className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 ${
                route === 'alerts'
                  ? 'bg-motaman-600 text-white border-motaman-600'
                  : 'bg-white text-motaman-700 border-motaman-200 hover:bg-motaman-50'
              }`}
              title={t('التنبيهات والإشعارات', 'Alerts & Notifications')}
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadAlertsCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow">
                  {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount}
                </span>
              )}
            </button>

            {/* Language Switch */}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="inline-flex items-center gap-1 rounded-full bg-motaman-50 border border-motaman-200 px-3 h-10 text-xs font-extrabold text-motaman-800 hover:bg-motaman-100 active:scale-95 transition-all"
            >
              <Globe className="w-3.5 h-3.5 text-motaman-600" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {/* User Avatar */}
            <img
              src={user?.photo || './assets/merchant.jpg'}
              alt={user?.name}
              className="hidden sm:block w-9 h-9 rounded-full object-cover border-2 border-motaman-200"
            />

            {/* Logout */}
            <button
              onClick={logout}
              className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center hover:bg-rose-100 active:scale-95 transition-all"
              title={t('تسجيل خروج', 'Sign Out')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28">
        {children}

        {/* App Signature Footer */}
        <footer className="mt-8 pt-4 border-t border-motaman-100 text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-motaman-100 shadow-sm px-4 py-1.5 text-xs font-extrabold text-motaman-800">
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {t('عدد التحميلات الرسمية:', 'Official Downloads:')}{' '}
              <span className="text-emerald-700">{db.officialDownloads.toLocaleString()}</span>
            </span>
          </div>
          <p className="text-xs font-extrabold text-motaman-900">
            Developed by <span className="text-motaman-600">ashraf Salah</span>
          </p>
        </footer>
      </main>

      {/* Rounded Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-40 px-3 pb-2.5 safe-bottom pointer-events-none">
        <div className="max-w-xl mx-auto glass-white border border-motaman-200/90 shadow-xl shadow-motaman-900/10 rounded-full px-2 py-1.5 grid grid-cols-5 gap-1 pointer-events-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setRoute(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-full transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-l from-motaman-600 to-motaman-500 text-white shadow-md shadow-motaman-500/30'
                    : 'text-slate-600 hover:bg-motaman-50 hover:text-motaman-700'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="text-[10px] font-extrabold mt-0.5 leading-none">
                  {t(item.labelAr, item.labelEn)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Stack */}
      <div className="fixed top-20 inset-x-4 z-50 flex flex-col items-center gap-2 pointer-events-none">
        {toasts.map((item) => {
          const style =
            item.kind === 'success'
              ? 'bg-emerald-600 text-white'
              : item.kind === 'warning'
              ? 'bg-amber-500 text-white'
              : item.kind === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-motaman-800 text-white';
          return (
            <div
              key={item.id}
              className={`pointer-events-auto max-w-md w-full rounded-full shadow-lg px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-2 ${style}`}
            >
              <span>{item.text}</span>
              <button onClick={() => dismissToast(item.id)} className="opacity-80 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
