import React, { useMemo, useState } from 'react';
import {
  Users,
  Star,
  Edit3,
  Camera,
  ImagePlus,
  X,
  Save,
  Trash2,
  MapPin,
  Search
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CairoZone, Merchant } from '../types';
import { TRADE_TYPES } from '../data/referenceData';
import { ContactButtons } from '../components/ContactButtons';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { formatCurrency } from '../lib/contact';
import { compressImageFile } from '../lib/image';

interface MerchantsPageProps {
  mode: 'all' | 'distinguished' | 'preferences';
}

const CAIRO_ZONES: CairoZone[] = ['Central Cairo', 'South Cairo', 'East Cairo', 'West Cairo'];

export const MerchantsPage: React.FC<MerchantsPageProps> = ({ mode }) => {
  const { db, updateDb, lang, t, user, isOwner, selectedMerchantId, setSelectedMerchantId, toast } =
    useApp();
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [editing, setEditing] = useState<Merchant | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [tradeType, setTradeType] = useState('Food Wholesale');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState<CairoZone>('Central Cairo');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [backupPhone, setBackupPhone] = useState('');
  const [landline, setLandline] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState('');
  const [isDistinguished, setIsDistinguished] = useState(mode === 'distinguished');
  const [isFavorite, setIsFavorite] = useState(mode === 'preferences');
  const [favoriteRating, setFavoriteRating] = useState(5);

  const visibleList = useMemo(() => {
    let list = isOwner
      ? db.merchants
      : db.merchants.filter(
          (m) => m.ownerUserId === user?.id || m.id === user?.merchantId || m.isDistinguished
        );

    if (mode === 'distinguished') list = list.filter((m) => m.isDistinguished);
    if (mode === 'preferences') list = list.filter((m) => m.isFavorite);
    if (zoneFilter !== 'ALL') list = list.filter((m) => m.zone === zoneFilter);
    if (selectedMerchantId && mode === 'all' && !search) {
      const exact = list.filter((m) => m.id === selectedMerchantId);
      if (exact.length > 0) return exact;
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.tradeName.toLowerCase().includes(q) ||
          m.primaryPhone.includes(q) ||
          m.backupPhone.includes(q) ||
          m.address.toLowerCase().includes(q)
      );
    }
    return list;
  }, [db.merchants, isOwner, mode, search, selectedMerchantId, user, zoneFilter]);

  const regularCount = db.merchants.length;
  const distCount = db.merchants.filter((m) => m.isDistinguished).length;

  const openNewForm = () => {
    setEditing(null);
    setName('');
    setTradeName('');
    setTradeType('Food Wholesale');
    setAddress('');
    setZone('Central Cairo');
    setPrimaryPhone('');
    setBackupPhone('');
    setLandline('');
    setNotes('');
    setPhoto('');
    setIsDistinguished(mode === 'distinguished');
    setIsFavorite(mode === 'preferences');
    setFavoriteRating(5);
    setShowForm(true);
  };

  const openEditForm = (m: Merchant) => {
    setEditing(m);
    setName(m.name);
    setTradeName(m.tradeName);
    setTradeType(m.tradeType);
    setAddress(m.address);
    setZone(m.zone);
    setPrimaryPhone(m.primaryPhone);
    setBackupPhone(m.backupPhone);
    setLandline(m.landline || '');
    setNotes(m.notes || '');
    setPhoto(m.photo || '');
    setIsDistinguished(m.isDistinguished);
    setIsFavorite(!!m.isFavorite);
    setFavoriteRating(m.favoriteRating || 5);
    setShowForm(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhoto(compressed);
      toast(t('تم تحديث الصورة بنجاح — اضغط حفظ التاجر للتأكيد', 'Photo updated — tap Save to confirm'), 'success');
    } catch {
      toast(t('تعذر قراءة الصورة', 'Could not read image'), 'error');
    }
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !primaryPhone.trim()) return;
    const now = new Date().toISOString();

    if (editing) {
      const backupChanged = editing.backupPhone !== backupPhone.trim();
      updateDb((prev) => ({
        ...prev,
        merchants: prev.merchants.map((m) =>
          m.id === editing.id
            ? {
                ...m,
                name: name.trim(),
                tradeName: tradeName.trim() || name.trim(),
                tradeType,
                address: address.trim(),
                zone,
                primaryPhone: primaryPhone.trim(),
                backupPhone: backupPhone.trim(),
                landline: landline.trim(),
                notes: notes.trim(),
                photo: photo || m.photo,
                isDistinguished,
                isFavorite,
                favoriteRating,
                updatedAt: now,
                backupPhoneUpdatedAt: backupChanged ? now.slice(0, 10) : m.backupPhoneUpdatedAt
              }
            : m
        )
      }));
      toast(
        backupChanged
          ? t('تم تحديث بيانات التاجر وتاريخ تعديل الرقم الاحتياطي', 'Merchant updated & backup phone change date recorded')
          : t('تم تحديث بيانات التاجر بنجاح', 'Merchant updated successfully'),
        'success'
      );
    } else {
      if (regularCount >= 1000 && !isDistinguished) {
        toast(t('تم الوصول للحد الأقصى (1,000 تاجر)', 'Reached maximum limit of 1,000 merchants'), 'error');
        return;
      }
      const created: Merchant = {
        id: `m-${Date.now()}`,
        name: name.trim(),
        tradeName: tradeName.trim() || name.trim(),
        tradeType,
        address: address.trim(),
        zone,
        primaryPhone: primaryPhone.trim(),
        backupPhone: backupPhone.trim(),
        landline: landline.trim(),
        notes: notes.trim(),
        photo: photo || './assets/merchant.jpg',
        isDistinguished,
        isFavorite,
        favoriteRating,
        createdAt: now,
        updatedAt: now,
        backupPhoneUpdatedAt: backupPhone.trim() ? now.slice(0, 10) : undefined,
        ownerUserId: user?.id,
        balanceOwedToYou: 0,
        balanceYouOwe: 0
      };
      updateDb((prev) => ({
        ...prev,
        merchants: [created, ...prev.merchants]
      }));
      toast(t('تمت إضافة التاجر وحفظه في قاعدة البيانات', 'Merchant saved to database'), 'success');
    }
    setShowForm(false);
  };

  const handleDeleteAccount = (m: Merchant) => {
    const ok = window.confirm(
      t(`هل أنت متأكد من حذف حساب "${m.name}" نهائياً؟`, `Permanently delete account "${m.name}"?`)
    );
    if (!ok) return;
    updateDb((prev) => ({
      ...prev,
      merchants: prev.merchants.filter((item) => item.id !== m.id),
      users: prev.users.filter(
        (u) =>
          u.role === 'owner' ||
          (u.merchantId !== m.id && u.primaryPhone !== m.primaryPhone)
      )
    }));
    setShowForm(false);
    toast(t('تم حذف حساب التاجر نهائياً وتحديث الأعداد', 'Merchant account permanently deleted & counts updated'), 'warning');
  };

  const handleRemoveFavorite = (m: Merchant) => {
    updateDb((prev) => ({
      ...prev,
      merchants: prev.merchants.map((item) =>
        item.id === m.id ? { ...item, isFavorite: false } : item
      )
    }));
    toast(t('تم إلغاء التاجر من المفضلة', 'Removed merchant from preferences'), 'info');
  };

  const exportRows = visibleList.map((m) => ({
    Name: m.name,
    TradeName: m.tradeName,
    TradeType: m.tradeType,
    Zone: m.zone,
    Address: m.address,
    PrimaryPhone: m.primaryPhone,
    BackupPhone: m.backupPhone,
    BackupUpdated: m.backupPhoneUpdatedAt || '',
    Distinguished: m.isDistinguished ? 'Yes' : 'No',
    Favorite6M: m.isFavorite ? 'Yes' : 'No',
    OwedToYou: m.balanceOwedToYou,
    YouOwe: m.balanceYouOwe,
    Notes: m.notes || ''
  }));

  const handleImport = (rows: Record<string, any>[]) => {
    const imported: Merchant[] = rows
      .filter((r) => r.Name || r.name)
      .map((r, i) => ({
        id: `m-imp-${Date.now()}-${i}`,
        name: String(r.Name || r.name),
        tradeName: String(r.TradeName || r.Name || r.name),
        tradeType: String(r.TradeType || 'General Trade'),
        zone: (CAIRO_ZONES.includes(r.Zone) ? r.Zone : 'Central Cairo') as CairoZone,
        address: String(r.Address || ''),
        primaryPhone: String(r.PrimaryPhone || r.Phone || ''),
        backupPhone: String(r.BackupPhone || ''),
        notes: String(r.Notes || ''),
        photo: './assets/merchant.jpg',
        isDistinguished: String(r.Distinguished).toLowerCase() === 'yes' || mode === 'distinguished',
        isFavorite: mode === 'preferences',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ownerUserId: user?.id,
        balanceOwedToYou: Number(r.OwedToYou || 0),
        balanceYouOwe: Number(r.YouOwe || 0)
      }));
    if (imported.length > 0) {
      updateDb((prev) => ({ ...prev, merchants: [...imported, ...prev.merchants] }));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            {mode === 'preferences' ? (
              <Star className="w-6 h-6 text-amber-500" />
            ) : (
              <Users className="w-6 h-6 text-motaman-600" />
            )}
            {mode === 'distinguished'
              ? t('التجار المتميزون الإضافيون', 'Distinguished Merchants')
              : mode === 'preferences'
              ? t('المفضلة — أفضل تاجر خلال 6 أشهر', 'Preferences — Top Merchants (6 Months)')
              : t('إدارة ومجموعة التجار', 'Merchants Management')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              `جدول التجار: ${regularCount}/1,000 • التجار المتميزون: ${distCount}/500`,
              `Merchants capacity: ${regularCount}/1,000 • Distinguished: ${distCount}/500`
            )}
          </p>
        </div>

        <ExcelToolbar
          fileName={`motaman-merchants-${mode}`}
          rows={exportRows}
          onAdd={openNewForm}
          addLabelAr="إضافة تاجر"
          addLabelEn="Add Merchant"
          onImportRows={handleImport}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-motaman-500 absolute top-3.5 start-3.5" />
          <input
            className="motaman-input ps-10"
            value={search}
            onChange={(e) => {
              setSelectedMerchantId(null);
              setSearch(e.target.value);
            }}
            placeholder={t('ابحث بالاسم أو الهاتف أو العنوان...', 'Search name, phone or address...')}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setZoneFilter('ALL')}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition-all ${
              zoneFilter === 'ALL'
                ? 'bg-motaman-600 text-white border-motaman-600'
                : 'bg-white text-motaman-800 border-motaman-200'
            }`}
          >
            {t('كل القاهرة', 'All Zones')}
          </button>
          {CAIRO_ZONES.map((z) => (
            <button
              key={z}
              onClick={() => setZoneFilter(z)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition-all ${
                zoneFilter === z
                  ? 'bg-motaman-600 text-white border-motaman-600'
                  : 'bg-white text-motaman-800 border-motaman-200'
              }`}
            >
              {z === 'Central Cairo'
                ? t('وسط القاهرة', 'Central Cairo')
                : z === 'South Cairo'
                ? t('جنوب القاهرة', 'South Cairo')
                : z === 'East Cairo'
                ? t('شرق القاهرة', 'East Cairo')
                : t('غرب القاهرة', 'West Cairo')}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Shortcut Indicator */}
      {selectedMerchantId && mode === 'all' && !search && (
        <div className="flex items-center justify-between rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-2 text-xs font-bold text-indigo-800">
          <span>{t('عرض التاجر عبر الاختصار المباشر', 'Viewing merchant from home shortcut')}</span>
          <button onClick={() => setSelectedMerchantId(null)} className="underline">
            {t('عرض الكل', 'Show all')}
          </button>
        </div>
      )}

      {/* Merchants Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {visibleList.map((m) => (
          <div key={m.id} className="motaman-card p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-3">
              <img
                src={m.photo || './assets/merchant.jpg'}
                alt={m.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-motaman-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-sm font-black text-motaman-900 truncate">{m.name}</h3>
                  {m.isDistinguished && (
                    <span className="text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                      ⭐ {t('متميز', 'VIP')}
                    </span>
                  )}
                  {m.isBlocked && (
                    <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                      {t('محظور', 'Blocked')}
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-motaman-700">{m.tradeName} • {m.tradeType}</p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-motaman-500" />
                  <span className="truncate">{m.zone} — {m.address}</span>
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[11px] text-slate-600 font-semibold">
                  <span>📞 {m.primaryPhone}</span>
                  {m.backupPhone && <span>📱 {m.backupPhone}</span>}
                </div>
                {m.backupPhoneUpdatedAt && (
                  <p className="text-[10px] text-indigo-600 font-bold mt-0.5">
                    {t('تاريخ تعديل الرقم الاحتياطي:', 'Backup phone edited:')} {m.backupPhoneUpdatedAt}
                  </p>
                )}
              </div>
            </div>

            {(m.balanceOwedToYou > 0 || m.balanceYouOwe > 0) && (
              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                {m.balanceOwedToYou > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                    {t('لك:', 'Owed:')} {formatCurrency(m.balanceOwedToYou, lang)}
                  </span>
                )}
                {m.balanceYouOwe > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                    {t('عليك:', 'Owe:')} {formatCurrency(m.balanceYouOwe, lang)}
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-motaman-100">
              <ContactButtons
                phone={m.primaryPhone}
                name={m.name}
                merchantIdForShortcut={m.id}
                compact
              />
              <div className="flex items-center gap-1.5">
                {mode === 'preferences' && (
                  <button
                    onClick={() => handleRemoveFavorite(m)}
                    className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1.5 text-[11px] font-bold hover:bg-amber-100"
                  >
                    {t('إلغاء التفضيل', 'Unstar')}
                  </button>
                )}
                <button
                  onClick={() => openEditForm(m)}
                  className="inline-flex items-center gap-1 rounded-full bg-motaman-50 border border-motaman-200 text-motaman-700 px-3 py-1.5 text-[11px] font-bold hover:bg-motaman-100"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {t('تعديل', 'Edit')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-motaman-100">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">
                {editing ? t('تعديل بيانات التاجر', 'Edit Merchant') : t('إضافة تاجر جديد', 'Add New Merchant')}
              </h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-3">
              {/* Prominent Photo Editor (Gallery + Camera + Remove) */}
              <div className="rounded-2xl bg-motaman-50/70 border border-motaman-200 p-3 flex flex-col sm:flex-row items-center gap-3">
                <label
                  htmlFor="merchant-photo-gallery"
                  className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-motaman-400 shadow-sm shrink-0 cursor-pointer group"
                  title={t('اضغط لتغيير الصورة', 'Tap to change photo')}
                >
                  <img
                    src={photo || './assets/merchant.jpg'}
                    alt="trade"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-motaman-900/75 text-white text-[9px] font-bold text-center py-0.5">
                    {t('تعديل', 'Edit')}
                  </span>
                </label>

                <div className="flex-1 w-full space-y-2 text-center sm:text-start">
                  <p className="text-xs font-black text-motaman-900">
                    {t('صورة التاجر أو النشاط التجاري', 'Merchant / Trade Photo')}
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <input
                      id="merchant-photo-gallery"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                    <label
                      htmlFor="merchant-photo-gallery"
                      className="motaman-btn-primary py-2 px-3.5 text-xs cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{t('تعديل / اختيار من المعرض', 'Choose from Gallery')}</span>
                    </label>

                    <input
                      id="merchant-photo-camera"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                    <label
                      htmlFor="merchant-photo-camera"
                      className="motaman-btn-secondary py-2 px-3.5 text-xs cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{t('تصوير بالكاميرا', 'Take Photo')}</span>
                    </label>

                    {photo && photo !== './assets/merchant.jpg' && (
                      <button
                        type="button"
                        onClick={() => setPhoto('')}
                        className="motaman-btn-danger py-2 px-3 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t('حذف الصورة', 'Remove')}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('اسم التاجر *', 'Merchant Name *')}</label>
                  <input className="motaman-input" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div>
                  <label className="motaman-label">{t('الاسم التجاري', 'Trade Name')}</label>
                  <input className="motaman-input" value={tradeName} onChange={(e) => setTradeName(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('نوع التجارة', 'Type of Trade')}</label>
                  <select className="motaman-input" value={tradeType} onChange={(e) => setTradeType(e.target.value)}>
                    {TRADE_TYPES.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {t(tr.ar, tr.en)}
                      </option>
                    ))}
                    {(db.customTradeTypes || []).map((tr) => (
                      <option key={tr.id} value={tr.ar}>
                        {t(tr.ar, tr.en)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="motaman-label">{t('المنطقة (القاهرة)', 'Cairo Zone')}</label>
                  <select className="motaman-input" value={zone} onChange={(e) => setZone(e.target.value as CairoZone)}>
                    <option value="Central Cairo">{t('وسط القاهرة', 'Central Cairo')}</option>
                    <option value="South Cairo">{t('جنوب القاهرة', 'South Cairo')}</option>
                    <option value="East Cairo">{t('شرق القاهرة', 'East Cairo')}</option>
                    <option value="West Cairo">{t('غرب القاهرة', 'West Cairo')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="motaman-label">{t('الهاتف الأساسي *', 'Primary Phone *')}</label>
                  <input className="motaman-input" value={primaryPhone} onChange={(e) => setPrimaryPhone(e.target.value)} required />
                </div>
                <div>
                  <label className="motaman-label">{t('الهاتف الاحتياطي', 'Backup Phone')}</label>
                  <input className="motaman-input" value={backupPhone} onChange={(e) => setBackupPhone(e.target.value)} />
                </div>
                <div>
                  <label className="motaman-label">{t('الأرضي', 'Landline')}</label>
                  <input className="motaman-input" value={landline} onChange={(e) => setLandline(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="motaman-label">{t('العنوان التفصيلي / الملاحظات', 'Address & Notes')}</label>
                <input className="motaman-input" value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>

              <div>
                <label className="motaman-label">{t('ملاحظات إضافية', 'Additional Notes')}</label>
                <textarea className="motaman-input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold text-motaman-800">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isDistinguished} onChange={(e) => setIsDistinguished(e.target.checked)} className="accent-motaman-600 w-4 h-4" />
                  {t('تاجر متميز (ضمن قائمة 500)', 'Distinguished Merchant (500 list)')}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isFavorite} onChange={(e) => setIsFavorite(e.target.checked)} className="accent-amber-500 w-4 h-4" />
                  {t('ضمن المفضلة (آخر 6 أشهر)', 'Favorite (Last 6 months)')}
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-motaman-100">
                {editing ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteAccount(editing)}
                    className="motaman-btn-danger text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>🗑️ {t('حذف الحساب', 'Delete account')}</span>
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowForm(false)} className="motaman-btn-secondary py-2 px-4 text-xs">
                    {t('إلغاء', 'Cancel')}
                  </button>
                  <button type="submit" className="motaman-btn-primary py-2 px-5 text-xs">
                    <Save className="w-3.5 h-3.5" />
                    {t('حفظ التاجر', 'Save')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
