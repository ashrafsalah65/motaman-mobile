import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  Ban,
  Unlock,
  AlertTriangle,
  Copy,
  Edit3,
  Users,
  Landmark,
  Trash2,
  Cloud,
  CloudOff,
  RotateCcw,
  Image as ImageIcon,
  Camera,
  ImagePlus,
  Save,
  UserCog
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactButtons } from '../components/ContactButtons';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { formatCurrency } from '../lib/contact';
import { playWarningSound } from '../lib/audio';
import { compressImageFile } from '../lib/image';

export const OwnerPage: React.FC = () => {
  const {
    db,
    updateDb,
    resetDb,
    lang,
    t,
    user,
    isOwner,
    ownerGateUnlocked,
    setOwnerGateUnlocked,
    addAlert,
    toast,
    cloudStatus,
    merchantCount,
    customerCount
  } = useApp();
  const [previewTxPhoto, setPreviewTxPhoto] = useState<string | null>(null);
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | 'merchant' | 'customer'>('ALL');
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [editingFees, setEditingFees] = useState(false);
  const [draftFees, setDraftFees] = useState(db.feeBrackets);
  const [editingBankAccounts, setEditingBankAccounts] = useState(false);
  const [draftBank1, setDraftBank1] = useState(db.ownerBankAccounts[0] || '01273511115');
  const [draftBank2, setDraftBank2] = useState(db.ownerBankAccounts[1] || '01117372333');

  const ownerAccount = db.users.find((u) => u.role === 'owner');
  const [editOwnerName, setEditOwnerName] = useState(ownerAccount?.name || 'Ashraf Salah');
  const [editOwnerPass, setEditOwnerPass] = useState(ownerAccount?.password || 'admin');
  const [editOwnerSecQ, setEditOwnerSecQ] = useState(ownerAccount?.securityQuestion || 'motaman');
  const [editOwnerPhone1, setEditOwnerPhone1] = useState(ownerAccount?.primaryPhone || '01273511115');
  const [editOwnerPhone2, setEditOwnerPhone2] = useState(ownerAccount?.secondaryPhone || '01117372333');
  const [editOwnerLandline, setEditOwnerLandline] = useState(ownerAccount?.landline || '');
  const [editOwnerAddress, setEditOwnerAddress] = useState(ownerAccount?.address || '');
  const [editOwnerPhoto, setEditOwnerPhoto] = useState(ownerAccount?.photo || './assets/merchant.jpg');

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [secQ, setSecQ] = useState('');
  const [err, setErr] = useState('');
  const [photoChecked, setPhotoChecked] = useState(false);

  if (!isOwner) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <div className="motaman-card p-6 space-y-3 border-rose-200">
          <Lock className="w-8 h-8 text-rose-600 mx-auto" />
          <h2 className="text-lg font-black text-rose-800">
            {t('هذه الشاشة خاصة بمالك التطبيق فقط', 'Owner-Only Screen')}
          </h2>
        </div>
      </div>
    );
  }

  const openOwnerProfileEditor = () => {
    setEditOwnerName(ownerAccount?.name || 'Ashraf Salah');
    setEditOwnerPass(ownerAccount?.password || '');
    setEditOwnerSecQ(ownerAccount?.securityQuestion || '');
    setEditOwnerPhone1(ownerAccount?.primaryPhone || '01273511115');
    setEditOwnerPhone2(ownerAccount?.secondaryPhone || '01117372333');
    setEditOwnerLandline(ownerAccount?.landline || '');
    setEditOwnerAddress(ownerAccount?.address || '');
    setEditOwnerPhoto(ownerAccount?.photo || './assets/merchant.jpg');
    setShowProfileEdit(true);
  };

  const handleOwnerPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setEditOwnerPhoto(compressed);
    } catch {
      toast(t('تعذر قراءة الصورة', 'Could not read image'), 'error');
    }
    e.target.value = '';
  };

  const handleSaveOwnerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editOwnerName.trim() || !editOwnerPass.trim() || !editOwnerSecQ.trim()) {
      toast(t('يرجى إدخال الاسم وكلمة المرور والسؤال التأميني', 'Fill name, password & security question'), 'error');
      return;
    }
    updateDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.role === 'owner'
          ? {
              ...u,
              name: editOwnerName.trim(),
              password: editOwnerPass.trim(),
              securityQuestion: editOwnerSecQ.trim(),
              primaryPhone: editOwnerPhone1.trim(),
              secondaryPhone: editOwnerPhone2.trim(),
              landline: editOwnerLandline.trim(),
              address: editOwnerAddress.trim(),
              photo: editOwnerPhoto || u.photo
            }
          : u
      )
    }));
    setShowProfileEdit(false);
    toast(t('تم تحديث بيانات المالك والصورة وكلمة المرور بنجاح!', 'Owner profile, photo & password updated!'), 'success');
  };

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
              <input className="motaman-input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('أدخل اسم مالك التطبيق', 'Enter owner name')} required />
            </div>
            <div>
              <label className="motaman-label">{t('كلمة المرور', 'Password')}</label>
              <input type="password" className="motaman-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="•••••" required />
            </div>
            <div>
              <label className="motaman-label">{t('سؤال / عبارة الأمان', 'Security Statement')}</label>
              <input className="motaman-input" value={secQ} onChange={(e) => setSecQ(e.target.value)} placeholder={t('أدخل البيان التأميني', 'Enter security statement')} required />
            </div>
            {err && <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl p-2">{err}</p>}
            <button type="submit" className="motaman-btn-primary w-full py-3">
              <ShieldCheck className="w-4 h-4" />
              {t('فتح لوحة المالك', 'Unlock Owner Panel')}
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
        tx.id === txId
          ? { ...tx, feeStatus: 'paid', contactUnlocked: true, status: tx.isUnderReported ? 'flagged' : 'completed' }
          : tx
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

  const filteredUsers = db.users.filter((u) => {
    if (userRoleFilter === 'customer') return u.role === 'customer';
    if (userRoleFilter === 'merchant') return u.role === 'large_merchant' || u.role === 'small_merchant';
    return true;
  });

  const handleDeleteUser = (uId: string, uName: string, phone: string) => {
    if (!window.confirm(t(`حذف حساب "${uName}" نهائياً؟`, `Delete account "${uName}" permanently?`))) return;
    updateDb((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== uId),
      merchants: prev.merchants.filter((m) => m.ownerUserId !== uId && m.primaryPhone !== phone),
      customerDeals: prev.customerDeals.filter((d) => d.customerPhone !== phone)
    }));
    toast(t(`تم حذف ${uName} وتحديث الأعداد`, `Deleted ${uName} & updated counts`), 'warning');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-motaman-600" />
            {t('لوحة تحكم المالك والمدفوعات والحظر', 'Owner Control Panel, Payments & Blocking')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(`مرحباً ${user?.name || 'Ashraf Salah'} — مراقبة جميع التجار والعملاء والتحويلات البنكية`, 'Monitor all registered merchants, customers & bank transfers')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={openOwnerProfileEditor} className="motaman-btn-secondary py-2 px-3.5 text-xs">
            <UserCog className="w-4 h-4" />
            {t('تعديل بيانات المالك', 'Edit Owner Profile')}
          </button>
          <ExcelToolbar fileName="motaman-owner-fee-table" rows={exportRows} />
          <button
            onClick={() => {
              if (window.confirm(t('هل تريد تصفير جميع التجار والعملاء والمعاملات لبداية حقيقية؟', 'Zero all merchants, customers & transactions for a clean start?'))) {
                resetDb();
              }
            }}
            className="motaman-btn-danger py-2 px-3 text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('تصفير البيانات', 'Reset Data')}
          </button>
        </div>
      </div>

      {/* Real-time Cloud Sync Status Banner */}
      <div
        className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold ${
          cloudStatus === 'connected'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}
      >
        <div className="flex items-center gap-2">
          {cloudStatus === 'connected' ? (
            <Cloud className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <CloudOff className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <span>
            {cloudStatus === 'connected'
              ? t(
                  'متصل بقاعدة بيانات Firebase السحابية الحقيقية — جميع التجار والعملاء والتحويلات تتحدث لحظياً عبر كل الموبايلات.',
                  'Connected to Firebase Cloud — all merchants, customers & transfers sync live across all devices.'
                )
              : t(
                  'Firebase غير مربوط بعد — أضف بيانات مشروع Firebase في ملف src/lib/firebaseConfig.ts لتظهر لك كل التسجيلات من موبايلات الآخرين لحظياً.',
                  'Firebase not configured yet — paste your Firebase config into src/lib/firebaseConfig.ts to sync all devices live.'
                )}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-white rounded-full px-2.5 py-1 border border-current/20">
            {t(`تجار: ${merchantCount}`, `Merchants: ${merchantCount}`)}
          </span>
          <span className="bg-white rounded-full px-2.5 py-1 border border-current/20">
            {t(`عملاء: ${customerCount}`, `Customers: ${customerCount}`)}
          </span>
        </div>
      </div>

      {/* Owner Payment Accounts (with Edit/Save/Change) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black text-motaman-900">
            {t('حسابات استلام عمولة التطبيق (إنستاباي / محفظة المالك)', 'Owner InstaPay / Wallet Accounts')}
          </p>
          {!editingBankAccounts ? (
            <button
              type="button"
              onClick={() => {
                setDraftBank1(db.ownerBankAccounts[0] || '');
                setDraftBank2(db.ownerBankAccounts[1] || '');
                setEditingBankAccounts(true);
              }}
              className="text-[11px] font-bold text-motaman-700 bg-motaman-50 border border-motaman-200 rounded-full px-3 py-1 hover:bg-motaman-100"
            >
              <Edit3 className="w-3 h-3 inline me-1" />
              {t('تعديل الأرقام', 'Edit Accounts')}
            </button>
          ) : (
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setEditingBankAccounts(false)}
                className="text-[11px] font-bold text-slate-600 bg-slate-100 rounded-full px-3 py-1"
              >
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const list = [draftBank1.trim(), draftBank2.trim()].filter(Boolean);
                  updateDb((prev) => ({ ...prev, ownerBankAccounts: list }));
                  setEditingBankAccounts(false);
                  toast(t('تم حفظ أرقام حساب المالك بنجاح', 'Owner account numbers saved'), 'success');
                }}
                className="text-[11px] font-bold text-white bg-motaman-600 rounded-full px-3 py-1"
              >
                {t('حفظ', 'Save')}
              </button>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {editingBankAccounts ? (
            <>
              <div className="motaman-card p-3">
                <label className="motaman-label">{t('رقم الحساب الأول', 'Primary Account')}</label>
                <input className="motaman-input font-black" value={draftBank1} onChange={(e) => setDraftBank1(e.target.value)} />
              </div>
              <div className="motaman-card p-3">
                <label className="motaman-label">{t('رقم الحساب الثاني', 'Secondary Account')}</label>
                <input className="motaman-input font-black" value={draftBank2} onChange={(e) => setDraftBank2(e.target.value)} />
              </div>
            </>
          ) : (
            db.ownerBankAccounts.map((acc) => (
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
            ))
          )}
          <div className="motaman-card p-4 hero-gradient text-white">
            <p className="text-[11px] font-bold text-sky-100">{t('إجمالي عمولات مؤتمن المحصّلة', 'Collected App Fees')}</p>
            <p className="text-2xl font-black mt-0.5">{formatCurrency(totalCollectedFees, lang)}</p>
          </div>
        </div>
      </div>

      {/* ALL Registered Users Monitor (Real Merchants & Customers) */}
      <section className="motaman-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-motaman-600" />
            {t(`سجل جميع المسجلين في التطبيق (${filteredUsers.length})`, `All Registered Users (${filteredUsers.length})`)}
          </h2>
          <div className="flex gap-1.5">
            {([
              ['ALL', 'الكل', 'All'],
              ['merchant', 'تجار', 'Merchants'],
              ['customer', 'عملاء', 'Customers']
            ] as const).map(([id, ar, en]) => (
              <button
                key={id}
                onClick={() => setUserRoleFilter(id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold border ${
                  userRoleFilter === id ? 'bg-motaman-600 text-white border-motaman-600' : 'bg-white border-motaman-200 text-motaman-800'
                }`}
              >
                {t(ar, en)}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {filteredUsers.map((u) => (
            <div key={u.id} className="rounded-2xl border border-motaman-100 bg-motaman-50/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={u.photo || './assets/merchant.jpg'}
                  alt={u.name}
                  className="w-11 h-11 rounded-full object-cover border border-motaman-200 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs font-black text-motaman-900 truncate">{u.name}</p>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        u.role === 'owner'
                          ? 'bg-motaman-900 text-white'
                          : u.role === 'customer'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {u.role === 'owner'
                        ? t('مالك التطبيق', 'Owner')
                        : u.role === 'customer'
                        ? t('عميل', 'Customer')
                        : u.role === 'large_merchant'
                        ? t('تاجر كبير', 'Large Merchant')
                        : t('تاجر صغير', 'Small Merchant')}
                    </span>
                    {u.isBlocked && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        {t('محظور', 'Blocked')}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 font-semibold">
                    📞 {u.primaryPhone} {u.secondaryPhone ? `• ${u.secondaryPhone}` : ''} • {u.createdAt.slice(0, 10)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ContactButtons phone={u.primaryPhone} name={u.name} compact />
                {u.role !== 'owner' && (
                  <button
                    onClick={() => handleDeleteUser(u.id, u.name, u.primaryPhone)}
                    className="motaman-btn-danger py-1.5 px-2.5"
                    title={t('حذف الحساب', 'Delete user')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ALL Bank Transfers & Financial Transactions Monitor */}
      <section className="motaman-card p-4 space-y-3">
        <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
          <Landmark className="w-5 h-5 text-indigo-600" />
          {t(`مراقبة جميع المعاملات والتحويلات البنكية (${db.transactions.length})`, `All Transactions & Bank Transfers (${db.transactions.length})`)}
        </h2>
        {db.transactions.length === 0 ? (
          <p className="text-xs text-slate-500">{t('لا توجد معاملات أو تحويلات مسجلة حتى الآن.', 'No transactions or bank transfers recorded yet.')}</p>
        ) : (
          <div className="space-y-2">
            {db.transactions.map((tx) => (
              <div key={tx.id} className="rounded-2xl border border-motaman-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white">
                <div>
                  <p className="text-xs font-black text-motaman-900">{tx.title} — {tx.merchantName}</p>
                  <p className="text-[11px] text-slate-600">
                    {t('طريقة الدفع:', 'Method:')} <strong>{tx.paymentMethod}</strong> • {t('القيمة:', 'Value:')} <strong>{formatCurrency(tx.declaredAmount, lang)}</strong> • {t('رسوم التطبيق:', 'Fee:')} <strong>{formatCurrency(tx.appFee, lang)}</strong>
                    {tx.feePaidRef ? ` • Ref: ${tx.feePaidRef}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {tx.photo && (
                    <button
                      onClick={() => setPreviewTxPhoto(tx.photo || null)}
                      className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 px-2.5 py-1 text-[11px] font-bold"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      {t('عرض الإيصال', 'Receipt')}
                    </button>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      tx.feeStatus === 'paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : tx.feeStatus === 'pending_verification'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {tx.feeStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => handleVerifyAndUnblock(tx.id, tx.merchantId, tx.merchantName)}
                  className="motaman-btn-primary py-2 px-4 text-xs"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  {t('موافقة وإظهار بيانات التاجر', 'Approve & Reveal Merchant')}
                </button>
                <button
                  onClick={() => handleWarnAndBlockMerchant(tx.merchantId, tx.merchantName, tx.appFee)}
                  className="motaman-btn-danger py-2 px-3 text-xs"
                >
                  <Ban className="w-3.5 h-3.5" />
                  {t('رفض وبلوك فوري', 'Decline & Block')}
                </button>
              </div>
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

      {/* Editable App Fee Brackets Table — Owner Edit & Save buttons */}
      <section className="motaman-card p-4 space-y-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black text-motaman-900 flex items-center gap-2">
            <Edit3 className="w-4.5 h-4.5 text-motaman-600" />
            {t('جدول شرائح رسوم تطبيق مؤتمن (تعديل وحفظ للمالك فقط)', 'Mo’taman App Fee Brackets (Owner Edit/Save)')}
          </h2>
          {!editingFees ? (
            <button
              type="button"
              onClick={() => {
                setDraftFees(db.feeBrackets.map((b) => ({ ...b })));
                setEditingFees(true);
              }}
              className="motaman-btn-secondary py-2 px-4 text-xs"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {t('تعديل الرسوم', 'Edit Fees')}
            </button>
          ) : (
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditingFees(false)} className="motaman-btn-secondary py-2 px-4 text-xs">
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  updateDb((prev) => ({ ...prev, feeBrackets: draftFees }));
                  setEditingFees(false);
                  toast(t('تم حفظ جدول رسوم التطبيق بنجاح!', 'App fee brackets saved!'), 'success');
                }}
                className="motaman-btn-primary py-2 px-5 text-xs"
              >
                <Save className="w-3.5 h-3.5" />
                {t('حفظ التغييرات', 'Save Fees')}
              </button>
            </div>
          )}
        </div>
        <table className="w-full text-xs text-start min-w-[420px]">
          <thead>
            <tr className="bg-motaman-50 text-motaman-900 font-extrabold">
              <th className="p-2.5 text-start rounded-s-xl">{t('قيمة الصفقة (ج.م)', 'Transaction Value (EGP)')}</th>
              <th className="p-2.5 text-start rounded-e-xl">{t('رسوم التطبيق (ج.م)', 'App Fee (EGP)')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-motaman-100">
            {(editingFees ? draftFees : db.feeBrackets).map((b) => (
              <tr key={b.id}>
                <td className="p-2.5 font-bold text-slate-700">{t(b.labelAr, b.labelEn)}</td>
                <td className="p-2.5">
                  {editingFees ? (
                    <input
                      type="number"
                      className="motaman-input max-w-[140px] py-1.5 text-xs font-black text-motaman-800"
                      value={b.fee}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setDraftFees((prev) => prev.map((x) => (x.id === b.id ? { ...x, fee: val } : x)));
                      }}
                    />
                  ) : (
                    <span className="font-black text-motaman-800">
                      {b.fee.toLocaleString('en-US')} {t('ج.م', 'EGP')}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {previewTxPhoto && (
        <div
          onClick={() => setPreviewTxPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <img
            src={previewTxPhoto}
            alt="Transfer receipt"
            className="max-w-2xl w-full max-h-[85vh] object-contain rounded-3xl bg-white p-2"
          />
        </div>
      )}

      {/* Owner Profile Edit Modal (Basic Data, Photo, Password, Security Question) */}
      {showProfileEdit && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-motaman-100">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base flex items-center gap-2">
                <UserCog className="w-5 h-5" />
                {t('تعديل بيانات المالك الأساسية', 'Edit Owner Basic Data')}
              </h2>
              <button
                type="button"
                onClick={() => setShowProfileEdit(false)}
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveOwnerProfile} className="p-5 overflow-y-auto space-y-3">
              <div className="rounded-2xl bg-motaman-50 border border-motaman-200 p-3 flex flex-col sm:flex-row items-center gap-3">
                <img
                  src={editOwnerPhoto || './assets/merchant.jpg'}
                  alt="Owner"
                  className="w-20 h-20 rounded-full object-cover border-2 border-motaman-500 shrink-0"
                />
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  <input id="owner-photo-gallery" type="file" accept="image/*" onChange={handleOwnerPhotoChange} className="sr-only" />
                  <label htmlFor="owner-photo-gallery" className="motaman-btn-primary py-2 px-3 text-xs cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    {t('تغيير الصورة', 'Change Photo')}
                  </label>
                  <input id="owner-photo-cam" type="file" accept="image/*" capture="environment" onChange={handleOwnerPhotoChange} className="sr-only" />
                  <label htmlFor="owner-photo-cam" className="motaman-btn-secondary py-2 px-3 text-xs cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    {t('تصوير', 'Camera')}
                  </label>
                </div>
              </div>
              <div>
                <label className="motaman-label">{t('اسم المالك *', 'Owner Name *')}</label>
                <input className="motaman-input" value={editOwnerName} onChange={(e) => setEditOwnerName(e.target.value)} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('كلمة المرور الجديدة *', 'New Password *')}</label>
                  <input type="text" className="motaman-input" value={editOwnerPass} onChange={(e) => setEditOwnerPass(e.target.value)} required />
                </div>
                <div>
                  <label className="motaman-label">{t('السؤال / عبارة الأمان *', 'Security Statement *')}</label>
                  <input className="motaman-input" value={editOwnerSecQ} onChange={(e) => setEditOwnerSecQ(e.target.value)} required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="motaman-label">{t('الهاتف الأساسي', 'Primary Phone')}</label>
                  <input className="motaman-input" value={editOwnerPhone1} onChange={(e) => setEditOwnerPhone1(e.target.value)} />
                </div>
                <div>
                  <label className="motaman-label">{t('الهاتف البديل', 'Backup Phone')}</label>
                  <input className="motaman-input" value={editOwnerPhone2} onChange={(e) => setEditOwnerPhone2(e.target.value)} />
                </div>
                <div>
                  <label className="motaman-label">{t('الأرضي', 'Landline')}</label>
                  <input className="motaman-input" value={editOwnerLandline} onChange={(e) => setEditOwnerLandline(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="motaman-label">{t('العنوان', 'Address')}</label>
                <input className="motaman-input" value={editOwnerAddress} onChange={(e) => setEditOwnerAddress(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowProfileEdit(false)} className="motaman-btn-secondary py-2 px-4 text-xs">
                  {t('إلغاء', 'Cancel')}
                </button>
                <button type="submit" className="motaman-btn-primary py-2 px-5 text-xs">
                  <Save className="w-3.5 h-3.5" />
                  {t('حفظ البيانات الجديدة', 'Save Profile')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
