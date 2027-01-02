import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { AppAlert, AppDatabase, Language, RouteId, UserAccount } from '../types';
import { createSeedDatabase } from '../data/seedDb';
import { FRIENDLY_48H_MESSAGES, ROTATING_100_NOTICES } from '../data/rotatingNotices';
import { playFriendlyChime, playWarningSound } from '../lib/audio';
import { fireImmediateNotification, requestNotificationPermission } from '../lib/notifications';
import { saveUserToCloud, subscribeToCloudDatabase, syncDatabaseDiff } from '../lib/cloudDb';

const DB_KEY = 'motaman_db_v2';
const USER_KEY = 'motaman_current_user_v2';
const LANG_KEY = 'motaman_lang_v1';

export type CloudStatus = 'connected' | 'offline' | 'unconfigured';

interface ToastMessage {
  id: string;
  text: string;
  kind: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextValue {
  db: AppDatabase;
  updateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  resetDb: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (ar: string, en: string) => string;
  user: UserAccount | null;
  isOwner: boolean;
  ownerGateUnlocked: boolean;
  setOwnerGateUnlocked: (v: boolean) => void;
  login: (user: UserAccount) => void;
  logout: () => void;
  registerUser: (newUser: Omit<UserAccount, 'id' | 'createdAt'>) => UserAccount;
  route: RouteId;
  setRoute: (r: RouteId) => void;
  selectedMerchantId: string | null;
  setSelectedMerchantId: (id: string | null) => void;
  unreadAlertsCount: number;
  addAlert: (alert: Omit<AppAlert, 'id' | 'createdAt' | 'read'>) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  sendFriendly48hBroadcast: () => void;
  sendNextRotatingTip: () => void;
  toast: (text: string, kind?: ToastMessage['kind']) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  merchantCount: number;
  customerCount: number;
  cloudStatus: CloudStatus;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadDb(): AppDatabase {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDatabase;
      if (parsed && Array.isArray(parsed.merchants) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return createSeedDatabase();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<AppDatabase>(() => loadDb());
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserAccount) : null;
    } catch {
      return null;
    }
  });
  const [route, setRoute] = useState<RouteId>('home');
  const [selectedMerchantId, setSelectedMerchantId] = useState<string | null>(null);
  const [ownerGateUnlocked, setOwnerGateUnlocked] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>('unconfigured');
  const dbRef = useRef<AppDatabase>(db);
  dbRef.current = db;

  // Ensure default owner account is never missing even on an empty Firestore database
  const ensureOwner = useCallback((users: UserAccount[]): UserAccount[] => {
    const hasOwner = users.some((u) => u.role === 'owner');
    if (hasOwner) return users;
    const defaultOwner = createSeedDatabase().users[0];
    return [defaultOwner, ...users];
  }, []);

  // Subscribe to real-time Firebase Firestore updates across all phones
  useEffect(() => {
    const unsub = subscribeToCloudDatabase(
      (patch) => {
        setDb((prev) => ({
          ...prev,
          ...patch,
          ...(patch.users ? { users: ensureOwner(patch.users) } : {})
        }));
      },
      (status) => {
        setCloudStatus(status);
        // Count this device locally once when Firebase isn't configured yet
        if (status === 'unconfigured') {
          const LOCAL_COUNT_FLAG = 'motaman_local_device_counted_v1';
          if (!localStorage.getItem(LOCAL_COUNT_FLAG)) {
            localStorage.setItem(LOCAL_COUNT_FLAG, new Date().toISOString());
            setDb((prev) => ({
              ...prev,
              officialDownloads: Math.max(1, prev.officialDownloads + 1)
            }));
          } else {
            setDb((prev) =>
              prev.officialDownloads < 1 ? { ...prev, officialDownloads: 1 } : prev
            );
          }
        }
      }
    );
    return unsub;
  }, [ensureOwner]);

  // Persist DB
  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      // storage quota warning
    }
  }, [db]);

  // Apply RTL/LTR and lang
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  // Deep link shortcut support (?merchant=id)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mid = params.get('merchant');
    if (mid) {
      setSelectedMerchantId(mid);
      setRoute('merchants');
    }
  }, []);

  // Request notification permission softly
  useEffect(() => {
    requestNotificationPermission().catch(() => {});
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const t = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (text: string, kind: ToastMessage['kind'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, kind }]);
      setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast]
  );

  const updateDb = useCallback((updater: (prev: AppDatabase) => AppDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      syncDatabaseDiff(prev, next);
      return next;
    });
  }, []);

  const resetDb = useCallback(() => {
    const seed = createSeedDatabase();
    const prev = dbRef.current;
    setDb(seed);
    syncDatabaseDiff(prev, seed);
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
    toast(t('تم تصفير البيانات بنجاح (بداية نظيفة حقيقية)', 'All data cleared (clean production start)'), 'info');
  }, [t, toast]);

  const login = useCallback((account: UserAccount) => {
    setUser(account);
    localStorage.setItem(USER_KEY, JSON.stringify(account));
    setOwnerGateUnlocked(false);
    setRoute('home');
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setOwnerGateUnlocked(false);
    localStorage.removeItem(USER_KEY);
    setRoute('home');
  }, []);

  const registerUser = useCallback(
    (newUser: Omit<UserAccount, 'id' | 'createdAt'>): UserAccount => {
      const created: UserAccount = {
        ...newUser,
        id: `u-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      const roleAr =
        created.role === 'customer'
          ? 'عميل جديد'
          : created.role === 'large_merchant'
          ? 'تاجر كبير / معتمد'
          : 'تاجر صغير';
      const newAlert: AppAlert = {
        id: `al-reg-${Date.now()}`,
        titleAr: `👤 تسجيل ${roleAr}: ${created.name}`,
        titleEn: `👤 New ${created.role} registered: ${created.name}`,
        bodyAr: `رقم الهاتف: ${created.primaryPhone} — تم التسجيل وحفظ البيانات في قاعدة البيانات.`,
        bodyEn: `Phone: ${created.primaryPhone} — Saved to database.`,
        severity: 'success',
        sound: 'chime',
        recipientName: 'Ashraf Salah (Owner)',
        read: false,
        createdAt: created.createdAt,
        category: 'system'
      };
      setDb((prev) => {
        const next: AppDatabase = {
          ...prev,
          users: [created, ...prev.users],
          alerts: [newAlert, ...prev.alerts]
        };
        syncDatabaseDiff(prev, next);
        return next;
      });
      saveUserToCloud(created).catch(() => {});
      return created;
    },
    []
  );

  const addAlert = useCallback(
    (alert: Omit<AppAlert, 'id' | 'createdAt' | 'read'>) => {
      const entry: AppAlert = {
        ...alert,
        id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        read: false
      };
      setDb((prev) => {
        const next = { ...prev, alerts: [entry, ...prev.alerts] };
        syncDatabaseDiff(prev, next);
        return next;
      });
      if (alert.sound === 'warning') playWarningSound();
      if (alert.sound === 'chime') playFriendlyChime();
      fireImmediateNotification(
        lang === 'ar' ? alert.titleAr : alert.titleEn,
        lang === 'ar' ? alert.bodyAr : alert.bodyEn
      );
    },
    [lang]
  );

  const markAlertRead = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === id ? { ...a, read: true } : a))
    }));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => ({ ...a, read: true }))
    }));
  }, []);

  const sendFriendly48hBroadcast = useCallback(() => {
    const activeMerchants = db.merchants.filter((m) => !m.isBlocked);
    const chosenMerchant = activeMerchants[db.rotatingNoticeIndex % Math.max(1, activeMerchants.length)];
    const msg = FRIENDLY_48H_MESSAGES[db.rotatingNoticeIndex % FRIENDLY_48H_MESSAGES.length];
    addAlert({
      titleAr: `💙 تحية مؤتمن كل 48 ساعة إلى ${chosenMerchant?.name || 'التاجر'}`,
      titleEn: `💙 48h Friendly Greeting to ${chosenMerchant?.name || 'Merchant'}`,
      bodyAr: msg.ar,
      bodyEn: msg.en,
      severity: 'friendly',
      sound: 'chime',
      recipientName: chosenMerchant?.name || 'Merchants',
      category: 'welcome'
    });
    setDb((prev) => ({
      ...prev,
      lastWelcomeBroadcastAt: new Date().toISOString(),
      rotatingNoticeIndex: prev.rotatingNoticeIndex + 1
    }));
    toast(t('تم إرسال رسالة الترحيب الودية بنجاح', 'Friendly 48h welcome message sent'), 'success');
  }, [addAlert, db.merchants, db.rotatingNoticeIndex, t, toast]);

  const sendNextRotatingTip = useCallback(() => {
    const idx = db.rotatingNoticeIndex % ROTATING_100_NOTICES.length;
    const notice = ROTATING_100_NOTICES[idx];
    addAlert({
      titleAr: `✨ إشعار سنوي متجدد (${idx + 1}/100)`,
      titleEn: `✨ Rotating Annual Notice (${idx + 1}/100)`,
      bodyAr: notice.ar,
      bodyEn: notice.en,
      severity: 'info',
      sound: 'chime',
      recipientName: t('جميع التجار', 'All Merchants'),
      category: 'system'
    });
    setDb((prev) => ({
      ...prev,
      rotatingNoticeIndex: (prev.rotatingNoticeIndex + 1) % 100
    }));
    toast(t(`تم إرسال الإشعار رقم ${idx + 1} من 100`, `Sent notice #${idx + 1} of 100`), 'success');
  }, [addAlert, db.rotatingNoticeIndex, t, toast]);

  // Keep user state synced with DB blocking/updates
  const syncedUser = user ? db.users.find((u) => u.id === user.id) || user : null;
  const isOwner = syncedUser?.role === 'owner';

  const unreadAlertsCount = db.alerts.filter((a) => !a.read).length;
  const merchantCount = db.merchants.length;
  const customerCount =
    new Set([
      ...db.users.filter((u) => u.role === 'customer').map((u) => u.primaryPhone),
      ...db.customerDeals.map((d) => d.customerPhone)
    ]).size;

  return (
    <AppContext.Provider
      value={{
        db,
        updateDb,
        resetDb,
        lang,
        setLang,
        t,
        user: syncedUser,
        isOwner,
        ownerGateUnlocked,
        setOwnerGateUnlocked,
        login,
        logout,
        registerUser,
        route,
        setRoute,
        selectedMerchantId,
        setSelectedMerchantId,
        unreadAlertsCount,
        addAlert,
        markAlertRead,
        markAllAlertsRead,
        sendFriendly48hBroadcast,
        sendNextRotatingTip,
        toast,
        toasts,
        dismissToast,
        merchantCount,
        customerCount,
        cloudStatus
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
