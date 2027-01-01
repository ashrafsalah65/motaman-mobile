import React, { useState } from 'react';
import { Tags, Plus, Trash2, Edit3, Save, X, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomTradeType } from '../types';
import { TRADE_TYPES } from '../data/referenceData';
import { ExcelToolbar } from '../components/ExcelToolbar';

export const TradeTypesPage: React.FC = () => {
  const { db, updateDb, t, user, isOwner, toast } = useApp();
  const [search, setSearch] = useState('');
  const [newAr, setNewAr] = useState('');
  const [newEn, setNewEn] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAr, setEditAr] = useState('');
  const [editEn, setEditEn] = useState('');

  const customList = db.customTradeTypes || [];
  const q = search.trim().toLowerCase();

  const filteredBuiltIn = TRADE_TYPES.filter(
    (tr) => !q || tr.ar.toLowerCase().includes(q) || tr.en.toLowerCase().includes(q)
  );
  const filteredCustom = customList.filter(
    (tr) => !q || tr.ar.toLowerCase().includes(q) || tr.en.toLowerCase().includes(q)
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAr.trim() && !newEn.trim()) return;
    const arVal = newAr.trim() || newEn.trim();
    const enVal = newEn.trim() || newAr.trim();
    const item: CustomTradeType = {
      id: `tt-${Date.now()}`,
      ar: arVal,
      en: enVal,
      createdBy: user?.name || 'User',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    updateDb((prev) => ({
      ...prev,
      customTradeTypes: [item, ...(prev.customTradeTypes || [])]
    }));
    setNewAr('');
    setNewEn('');
    toast(t('تمت إضافة نوع التجارة الجديد بنجاح وسيظهر في جميع القوائم!', 'New trade type added across all menus!'), 'success');
  };

  const startEdit = (tr: CustomTradeType) => {
    setEditingId(tr.id);
    setEditAr(tr.ar);
    setEditEn(tr.en);
  };

  const saveEdit = (id: string) => {
    if (!editAr.trim() && !editEn.trim()) return;
    updateDb((prev) => ({
      ...prev,
      customTradeTypes: (prev.customTradeTypes || []).map((x) =>
        x.id === id ? { ...x, ar: editAr.trim() || x.ar, en: editEn.trim() || x.en } : x
      )
    }));
    setEditingId(null);
    toast(t('تم تعديل نوع التجارة وحفظه', 'Trade type updated & saved'), 'success');
  };

  const handleDelete = (tr: CustomTradeType) => {
    if (!window.confirm(t(`حذف نوع التجارة "${tr.ar}"؟`, `Delete trade type "${tr.en}"?`))) return;
    updateDb((prev) => ({
      ...prev,
      customTradeTypes: (prev.customTradeTypes || []).filter((x) => x.id !== tr.id)
    }));
    toast(t('تم حذف نوع التجارة', 'Trade type deleted'), 'warning');
  };

  const exportRows = [
    ...TRADE_TYPES.map((tr) => ({ Type: 'Default', Arabic: tr.ar, English: tr.en, AddedBy: 'System' })),
    ...customList.map((tr) => ({ Type: 'Custom', Arabic: tr.ar, English: tr.en, AddedBy: tr.createdBy }))
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Tags className="w-6 h-6 text-motaman-600" />
            {t('إضافة أنواع تجارة إضافية', 'Additional Trade Types')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              'يمكن لأي تاجر إضافة نوع تجارته بحرية ليظهر تلقائياً في شاشات التجار والمخزون والصفقات والعملاء.',
              'Add any custom trade category so it automatically appears across merchants, inventory, deals & customers.'
            )}
          </p>
        </div>
        <ExcelToolbar fileName="motaman-trade-types" rows={exportRows} />
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="motaman-card p-4 space-y-3 bg-gradient-to-l from-motaman-50/70 to-white">
        <h2 className="text-sm font-black text-motaman-900">{t('إضافة نوع تجارة جديد', 'Add New Trade Type')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            className="motaman-input"
            value={newAr}
            onChange={(e) => setNewAr(e.target.value)}
            placeholder={t('اسم التجارة بالعربي (مثال: أدوات صحية) *', 'Trade name (Arabic) *')}
            required
          />
          <input
            className="motaman-input"
            value={newEn}
            onChange={(e) => setNewEn(e.target.value)}
            placeholder={t('الاسم بالإنجليزية (اختياري)', 'Trade name (English - optional)')}
          />
          <button type="submit" className="motaman-btn-primary py-2.5 text-xs">
            <Plus className="w-4 h-4" />
            {t('إضافة وحفظ', 'Add & Save')}
          </button>
        </div>
      </form>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-motaman-500 absolute top-3.5 start-3.5" />
        <input
          className="motaman-input ps-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('ابحث في أنواع التجارة...', 'Search trade types...')}
        />
      </div>

      {/* Custom Added Trade Types */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-motaman-900">
          {t(`أنواع التجارة المضافة (${filteredCustom.length})`, `Custom Trade Types (${filteredCustom.length})`)}
        </h2>
        {filteredCustom.length === 0 ? (
          <div className="motaman-card p-4 text-xs text-slate-500 text-center">
            {t('لم تتم إضافة أنواع تجارة مخصصة بعد — استخدم النموذج بالأعلى لإضافة نشاطك.', 'No custom trade types yet — add yours above.')}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredCustom.map((tr) => {
              const canManage = isOwner || tr.createdBy === user?.name;
              const isEditing = editingId === tr.id;
              return (
                <div key={tr.id} className="motaman-card p-3.5 space-y-2 border-s-4 border-s-emerald-500">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input className="motaman-input py-1.5 text-xs" value={editAr} onChange={(e) => setEditAr(e.target.value)} />
                      <input className="motaman-input py-1.5 text-xs" value={editEn} onChange={(e) => setEditEn(e.target.value)} />
                      <div className="flex gap-1.5 justify-end">
                        <button type="button" onClick={() => setEditingId(null)} className="motaman-btn-secondary py-1 px-2.5 text-[11px]">
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => saveEdit(tr.id)} className="motaman-btn-primary py-1 px-3 text-[11px]">
                          <Save className="w-3.5 h-3.5" />
                          {t('حفظ', 'Save')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-motaman-900">{tr.ar}</p>
                        <p className="text-[11px] font-semibold text-motaman-600">{tr.en}</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {t('أضافه:', 'Added by:')} {tr.createdBy} • {tr.createdAt}
                        </p>
                      </div>
                      {canManage && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => startEdit(tr)}
                            className="w-7 h-7 rounded-full bg-motaman-50 text-motaman-700 flex items-center justify-center hover:bg-motaman-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(tr)}
                            className="w-7 h-7 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Built-in Trade Types */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-slate-700">
          {t(`أنواع التجارة الأساسية (${filteredBuiltIn.length})`, `Standard Trade Types (${filteredBuiltIn.length})`)}
        </h2>
        <div className="flex flex-wrap gap-2">
          {filteredBuiltIn.map((tr) => (
            <span
              key={tr.id}
              className="rounded-full bg-white border border-motaman-200 px-3.5 py-1.5 text-xs font-bold text-motaman-800 shadow-sm"
            >
              {t(tr.ar, tr.en)}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};
