import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Globe,
  Lock,
  LogIn,
  ShieldQuestion,
  UserPlus,
  Users,
  Download,
  CheckSquare,
  Square,
  Star
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { TermsModal } from './TermsModal';

export const AuthScreen: React.FC = () => {
  const { db, updateDb, lang, setLang, t, login, registerUser, toast, merchantCount, customerCount } =
    useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'additions'>('login');
  const [showTerms, setShowTerms] = useState(false);

  // Login fields
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRole, setLoginRole] = useState<UserRole>('owner');
  const [loginSecurity, setLoginSecurity] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register / Other Additions fields
  const [fullName, setFullName] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [landline, setLandline] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regSecurity, setRegSecurity] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('large_merchant');
  const [regPhoto, setRegPhoto] = useState<string>('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [regError, setRegError] = useState('');
  const [justRegistered, setJustRegistered] = useState<{ name: string; photo?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Live preview of account holder photo on login
  const matchedLoginUser = useMemo(() => {
    const q = loginName.trim().toLowerCase();
    if (!q) return null;
    return db.users.find((u) => u.name.toLowerCase() === q) || null;
  }, [db.users, loginName]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setRegPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const nameTrim = loginName.trim().toLowerCase();
    const found = db.users.find(
      (u) =>
        u.name.trim().toLowerCase() === nameTrim &&
        u.password === loginPassword &&
        u.securityQuestion.trim().toLowerCase() === loginSecurity.trim().toLowerCase()
    );
    if (!found) {
      setLoginError(
        t(
          'البيانات غير صحيحة. تأكد من الاسم وكلمة المرور وعبارة الأمان (أو سجّل مستخدماً جديداً).',
          'Invalid credentials. Check name, password, and security statement (or register).'
        )
      );
      return;
    }
    toast(t(`مرحباً بك يا ${found.name} في مؤتمن`, `Welcome ${found.name} to Mo’taman`), 'success');
    login(found);
  };

  const handleQuickDemoFill = (role: 'owner' | 'merchant' | 'customer') => {
    if (role === 'owner') {
      setLoginName('Ashraf Salah');
      setLoginPassword('admin');
      setLoginRole('owner');
      setLoginSecurity('motaman');
    } else if (role === 'merchant') {
      setLoginName('الحاج محمود العطار');
      setLoginPassword('1234');
      setLoginRole('large_merchant');
      setLoginSecurity('مصر');
    } else {
      setLoginName('كريم عبدالله');
      setLoginPassword('1234');
      setLoginRole('customer');
      setLoginSecurity('شقة');
    }
    setLoginError('');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (!fullName.trim() || !primaryPhone.trim() || !regPassword || !regSecurity.trim()) {
      setRegError(t('برجاء استكمال كافة الحقول المطلوبة.', 'Please fill all required fields.'));
      return;
    }
    if (regPassword !== regConfirm) {
      setRegError(t('كلمتا المرور غير متطابقتين.', 'Passwords do not match.'));
      return;
    }
    if (mode === 'register' && !agreedTerms) {
      setRegError(
        t('يرجى الموافقة على الشروط والأحكام أولاً.', 'Please agree to the Terms & Conditions first.')
      );
      return;
    }

    const created = registerUser({
      name: fullName.trim(),
      password: regPassword,
      role: regRole,
      securityQuestion: regSecurity.trim(),
      primaryPhone: primaryPhone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      landline: landline.trim(),
      photo: regPhoto || './assets/merchant.jpg'
    });

    if (mode === 'additions' || regRole === 'large_merchant' || regRole === 'small_merchant') {
      updateDb((prev) => ({
        ...prev,
        merchants: [
          {
            id: `m-${Date.now()}`,
            name: fullName.trim(),
            tradeName: fullName.trim(),
            tradeType: 'General Trade',
            address: 'Cairo',
            zone: 'Central Cairo',
            primaryPhone: primaryPhone.trim(),
            backupPhone: secondaryPhone.trim(),
            landline: landline.trim(),
            photo: regPhoto || './assets/merchant.jpg',
            isDistinguished: mode === 'additions',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ownerUserId: created.id,
            balanceOwedToYou: 0,
            balanceYouOwe: 0
          },
          ...prev.merchants
        ]
      }));
    }

    setJustRegistered({ name: created.name, photo: created.photo });
    toast(
      t('تم حفظ البيانات بنجاح في قاعدة بيانات مؤتمن!', 'Saved securely to Mo’taman database!'),
      'success'
    );
    setLoginName(created.name);
    setLoginPassword('');
    setLoginSecurity('');
    setLoginRole(created.role);
    setMode('login');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-motaman-100 bg-gradient-to-l from-white to-motaman-50/70">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white shadow-md border border-motaman-100 flex items-center justify-center p-1.5">
            <img src="./Motamn.ico" alt="Mo'taman" className="w-8 h-8 object-contain" />
          </div>
          <div>
            <p className="text-base font-black text-motaman-900 leading-tight">
              {t('تطبيق مؤتمن', "Mo'taman App")}
            </p>
            <p className="text-[11px] font-bold text-motaman-500">
              {t('للتجار والعملاء', 'For Merchants & Customers')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          className="motaman-btn-secondary py-1.5 px-3.5 text-xs"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Side Merchant Illustration */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <div className="relative w-full max-w-xs rounded-[2rem] overflow-hidden shadow-xl shadow-motaman-900/10 border-4 border-motaman-100 bg-motaman-50">
            <img
              src="./assets/merchant.jpg"
              alt="Merchant wearing jalabiya welcoming users"
              className="w-full h-64 sm:h-80 object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-motaman-950/90 via-motaman-900/50 to-transparent p-4 text-white">
              <p className="text-sm font-black">
                {t('أهلاً بك في مؤتمن للتجار والعملاء', "Welcome to Mu'taman for Merchants & Customers")}
              </p>
              <p className="text-[11px] text-sky-100 mt-0.5">
                {t('أمان • شفافية • خصوصية كاملة لكل تاجر', 'Security • Transparency • Full Merchant Privacy')}
              </p>
            </div>
          </div>

          {/* Live User & Download Counters */}
          <div className="grid grid-cols-3 gap-2 w-full max-w-xs mt-4">
            <div className="rounded-2xl bg-motaman-50 border border-motaman-100 p-2.5 text-center">
              <Users className="w-4 h-4 text-motaman-600 mx-auto mb-0.5" />
              <p className="text-sm font-black text-motaman-900">{merchantCount}</p>
              <p className="text-[10px] font-bold text-slate-500">{t('التجار', 'Merchants')}</p>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-100 p-2.5 text-center">
              <Users className="w-4 h-4 text-sky-600 mx-auto mb-0.5" />
              <p className="text-sm font-black text-sky-900">{customerCount}</p>
              <p className="text-[10px] font-bold text-slate-500">{t('العملاء', 'Customers')}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-2.5 text-center">
              <Download className="w-4 h-4 text-emerald-600 mx-auto mb-0.5" />
              <p className="text-sm font-black text-emerald-900">
                {db.officialDownloads.toLocaleString()}
              </p>
              <p className="text-[10px] font-bold text-slate-500">{t('تحميل رسمي', 'Downloads')}</p>
            </div>
          </div>
        </div>

        {/* Center Auth Form Card */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-[2rem] border border-motaman-100 shadow-xl shadow-motaman-900/5 p-5 sm:p-7">
            <h1 className="text-xl sm:text-2xl font-black text-motaman-900 text-center">
              {t('مرحباً بكم في مؤتمن للتجار والعملاء', "Welcome to Mu'taman for Merchants and Customers")}
            </h1>

            {/* Mode Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 bg-motaman-50 p-1.5 rounded-full border border-motaman-100">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-full py-2 text-xs font-extrabold transition-all flex items-center justify-center gap-1 ${
                  mode === 'login' ? 'bg-motaman-600 text-white shadow' : 'text-motaman-800 hover:bg-white/60'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('تسجيل دخول', 'Sign In')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-full py-2 text-xs font-extrabold transition-all flex items-center justify-center gap-1 ${
                  mode === 'register' ? 'bg-motaman-600 text-white shadow' : 'text-motaman-800 hover:bg-white/60'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{t('مستخدم جديد', 'Register')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('additions')}
                className={`rounded-full py-2 text-xs font-extrabold transition-all flex items-center justify-center gap-1 ${
                  mode === 'additions' ? 'bg-motaman-600 text-white shadow' : 'text-motaman-800 hover:bg-white/60'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>{t('إضافات أخرى', 'Additions')}</span>
              </button>
            </div>

            {justRegistered && mode === 'login' && (
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-center gap-3">
                <img
                  src={justRegistered.photo || './assets/merchant.jpg'}
                  alt={justRegistered.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-emerald-400"
                />
                <div className="text-xs">
                  <p className="font-extrabold text-emerald-900">
                    {t('تم تسجيل الحساب بنجاح:', 'Account Registered:')} {justRegistered.name}
                  </p>
                  <p className="text-emerald-700">
                    {t('أدخل كلمة المرور وعبارة الأمان للدخول الآن.', 'Enter password & security statement to sign in.')}
                  </p>
                </div>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
                {/* Account Holder Photo Preview */}
                {matchedLoginUser && (
                  <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-motaman-50 border border-motaman-200">
                    <img
                      src={matchedLoginUser.photo || './assets/merchant.jpg'}
                      alt={matchedLoginUser.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-motaman-500"
                    />
                    <div>
                      <p className="text-xs font-black text-motaman-900">{matchedLoginUser.name}</p>
                      <p className="text-[11px] text-motaman-600 font-bold">
                        {t('تم التحقق من صاحب الحساب المسجل', 'Registered account holder verified')}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="motaman-label">{t('الاسم بالكامل', 'Full Name')}</label>
                  <input
                    className="motaman-input"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder={t('أدخل اسم المستخدم', 'Enter your name')}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="motaman-label flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-motaman-600" />
                      {t('كلمة المرور', 'Password')}
                    </label>
                    <input
                      type="password"
                      className="motaman-input"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••"
                      required
                    />
                  </div>
                  <div>
                    <label className="motaman-label">{t('من أنت؟ (نوع المستخدم)', 'Who are you?')}</label>
                    <select
                      className="motaman-input"
                      value={loginRole}
                      onChange={(e) => setLoginRole(e.target.value as UserRole)}
                    >
                      <option value="owner">{t('مالك التطبيق', 'App Owner')}</option>
                      <option value="large_merchant">{t('تاجر كبير / مورد', 'Large Merchant')}</option>
                      <option value="small_merchant">{t('تاجر صغير', 'Small Merchant')}</option>
                      <option value="customer">{t('عميل / مشتري', 'Customer')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="motaman-label flex items-center gap-1">
                    <ShieldQuestion className="w-3.5 h-3.5 text-motaman-600" />
                    {t('سؤال / عبارة الأمان والتحقق', 'Security / Verification Statement')}
                  </label>
                  <input
                    className="motaman-input"
                    value={loginSecurity}
                    onChange={(e) => setLoginSecurity(e.target.value)}
                    placeholder={t('مثال: motaman', 'e.g. motaman')}
                    required
                  />
                </div>

                {loginError && (
                  <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-2xl p-2.5">
                    {loginError}
                  </p>
                )}

                <button type="submit" className="motaman-btn-primary w-full py-3.5 text-base">
                  <LogIn className="w-4.5 h-4.5" />
                  <span>{t('دخول إلى مؤتمن', 'Sign In to Mo’taman')}</span>
                </button>

                {/* Quick Demo Fill */}
                <div className="pt-2 border-t border-motaman-100">
                  <p className="text-[11px] font-bold text-slate-500 text-center mb-2">
                    {t('دخول تجريبي سريع للاختبار:', 'Quick Demo Fill:')}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickDemoFill('owner')}
                      className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-motaman-50 text-motaman-800 border border-motaman-200 hover:bg-motaman-100"
                    >
                      {t('المالك (Ashraf Salah)', 'Owner (Ashraf Salah)')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickDemoFill('merchant')}
                      className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100"
                    >
                      {t('تاجر (الحاج محمود)', 'Merchant')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickDemoFill('customer')}
                      className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                    >
                      {t('عميل (كريم)', 'Customer')}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-4 space-y-3">
                <div className="rounded-2xl bg-motaman-50/70 border border-motaman-100 p-2.5 text-xs font-bold text-motaman-800 text-center">
                  {mode === 'additions'
                    ? t(
                        'شاشة الإضافات الأخرى: إضافة تاجر معتمد أو شخصية هامة بنفس البيانات',
                        'Other Additions: add approved merchants or VIP contacts with full details'
                      )
                    : t(
                        'تسجيل مستخدم جديد لأول مرة مع صورة شخصية لحماية الحساب',
                        'First-time user registration with profile photo security verification'
                      )}
                </div>

                {/* Photo upload */}
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-dashed border-motaman-300 bg-motaman-50 flex items-center justify-center shrink-0">
                    {regPhoto ? (
                      <img src={regPhoto} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-motaman-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="motaman-btn-secondary py-2 px-4 text-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{t('رفع صورة شخصية للتحقق', 'Upload Profile Photo')}</span>
                    </button>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {t('إجراء أمني للتأكد من هوية صاحب الجهاز', 'Security measure to verify device owner')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="motaman-label">{t('الاسم بالكامل *', 'Full Name *')}</label>
                    <input
                      className="motaman-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="motaman-label">{t('نوع الحساب', 'Account Type')}</label>
                    <select
                      className="motaman-input"
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                    >
                      <option value="large_merchant">{t('تاجر كبير / معتمد', 'Large / Approved Merchant')}</option>
                      <option value="small_merchant">{t('تاجر صغير', 'Small Merchant')}</option>
                      <option value="customer">{t('عميل / مشتري', 'Customer')}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="motaman-label">{t('الهاتف الأساسي *', 'Primary Phone *')}</label>
                    <input
                      className="motaman-input"
                      value={primaryPhone}
                      onChange={(e) => setPrimaryPhone(e.target.value)}
                      placeholder="01xxxxxxxxx"
                      required
                    />
                  </div>
                  <div>
                    <label className="motaman-label">{t('الهاتف الاحتياطي', 'Secondary Phone')}</label>
                    <input
                      className="motaman-input"
                      value={secondaryPhone}
                      onChange={(e) => setSecondaryPhone(e.target.value)}
                      placeholder="01xxxxxxxxx"
                    />
                  </div>
                  <div>
                    <label className="motaman-label">{t('التليفون الأرضي', 'Landline')}</label>
                    <input
                      className="motaman-input"
                      value={landline}
                      onChange={(e) => setLandline(e.target.value)}
                      placeholder="02xxxxxxxx"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="motaman-label">{t('كلمة المرور *', 'Password *')}</label>
                    <input
                      type="password"
                      className="motaman-input"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="motaman-label">{t('تأكيد كلمة المرور *', 'Confirm Password *')}</label>
                    <input
                      type="password"
                      className="motaman-input"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="motaman-label">{t('سؤال / عبارة الأمان *', 'Security Statement *')}</label>
                  <input
                    className="motaman-input"
                    value={regSecurity}
                    onChange={(e) => setRegSecurity(e.target.value)}
                    placeholder={t('كلمة سرية لا يعرفها سواك', 'Private security word')}
                    required
                  />
                </div>

                {/* Terms checkbox */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !agreedTerms;
                      setAgreedTerms(next);
                      if (next) setShowTerms(true);
                    }}
                    className="text-motaman-600 shrink-0"
                  >
                    {agreedTerms ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                  </button>
                  <span className="text-xs text-slate-700">
                    {t('أوافق على ', 'I agree to the ')}
                    <button
                      type="button"
                      onClick={() => setShowTerms(true)}
                      className="font-extrabold text-motaman-700 underline"
                    >
                      {t('الشروط والأحكام وشرح البرنامج', 'Terms & Conditions and App Guide')}
                    </button>
                  </span>
                </div>

                {regError && (
                  <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-2xl p-2.5">
                    {regError}
                  </p>
                )}

                <button type="submit" className="motaman-btn-primary w-full py-3">
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {mode === 'additions'
                      ? t('حفظ الإضافة في قاعدة البيانات', 'Save Approved Addition')
                      : t('تسجيل وحفظ الحساب', 'Register & Save Account')}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-3 text-center border-t border-motaman-100 bg-motaman-50/50 text-xs font-bold text-motaman-800">
        Developed by <span className="text-motaman-600">ashraf Salah</span> •{' '}
        {t(`عدد التحميلات الرسمية: ${db.officialDownloads.toLocaleString()}`, `Official Downloads: ${db.officialDownloads.toLocaleString()}`)}
      </footer>

      <TermsModal open={showTerms} onClose={() => setShowTerms(false)} />
    </div>
  );
};
