import React, { useState } from 'react';
import { HelpCircle, Megaphone, Trash2, X, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InquiryItem, PromotionItem } from '../types';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { ContactButtons } from '../components/ContactButtons';
import { formatCurrency } from '../lib/contact';

export const InquiriesPage: React.FC = () => {
  const { db, updateDb, lang, t, toast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [merchantName, setMerchantName] = useState('');
  const [merchantPhone, setMerchantPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [amountDelayed, setAmountDelayed] = useState(0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InquiryItem = {
      id: `inq-${Date.now()}`,
      merchantName,
      merchantPhone,
      subject,
      details,
      amountDelayed,
      status: 'open',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    updateDb((prev) => ({ ...prev, inquiries: [item, ...prev.inquiries] }));
    setShowForm(false);
    toast(t('تم تسجيل الاستعلام لمتابعة التاجر المتأخر', 'Inquiry logged'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-orange-500" />
          {t('الاستعلامات ومتابعة التجار المتأخرين', 'Inquiries — Late Large Merchants')}
        </h1>
        <ExcelToolbar
          fileName="motaman-inquiries"
          rows={db.inquiries}
          onAdd={() => setShowForm(true)}
          addLabelAr="استعلام جديد"
          addLabelEn="New Inquiry"
        />
      </div>

      <div className="space-y-3">
        {db.inquiries.map((inq) => (
          <div key={inq.id} className="motaman-card p-4 space-y-2 border-s-4 border-s-orange-500">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-motaman-900">{inq.subject}</h3>
                <p className="text-xs font-bold text-orange-700">
                  {inq.merchantName} • {formatCurrency(inq.amountDelayed, lang)} • {inq.createdAt}
                </p>
                <p className="text-xs text-slate-600 mt-1">{inq.details}</p>
              </div>
              <select
                value={inq.status}
                onChange={(e) =>
                  updateDb((prev) => ({
                    ...prev,
                    inquiries: prev.inquiries.map((x) =>
                      x.id === inq.id ? { ...x, status: e.target.value as any } : x
                    )
                  }))
                }
                className="motaman-input w-auto py-1 text-xs font-bold"
              >
                <option value="open">{t('مفتوح', 'Open')}</option>
                <option value="escalated">{t('تم التصعيد', 'Escalated')}</option>
                <option value="resolved">{t('تم الحل', 'Resolved')}</option>
              </select>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-motaman-100">
              <ContactButtons phone={inq.merchantPhone} name={inq.merchantName} compact />
              <button onClick={() => updateDb((prev) => ({ ...prev, inquiries: prev.inquiries.filter((x) => x.id !== inq.id) }))} className="text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة استعلام عن تاجر متأخر', 'New Inquiry')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              <input className="motaman-input" value={merchantName} onChange={(e) => setMerchantName(e.target.value)} placeholder={t('اسم التاجر الكبير *', 'Large Merchant *')} required />
              <input className="motaman-input" value={merchantPhone} onChange={(e) => setMerchantPhone(e.target.value)} placeholder={t('رقم الهاتف *', 'Phone *')} required />
              <input className="motaman-input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={t('موضوع الاستعلام *', 'Subject *')} required />
              <input type="number" className="motaman-input" value={amountDelayed} onChange={(e) => setAmountDelayed(Number(e.target.value))} placeholder={t('القيمة المتأخرة', 'Delayed Amount')} />
              <textarea className="motaman-input" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={t('التفاصيل', 'Details')} />
              <button type="submit" className="motaman-btn-primary w-full py-2.5"><Save className="w-4 h-4" />{t('حفظ', 'Save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const PromotionsPage: React.FC = () => {
  const { db, updateDb, t, toast } = useApp();
  const [catFilter, setCatFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [advertiser, setAdvertiser] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<PromotionItem['category']>('monthly');
  const [discountText, setDiscountText] = useState('');
  const [description, setDescription] = useState('');
  const [validUntil, setValidUntil] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));

  const visible = db.promotions.filter((p) => catFilter === 'ALL' || p.category === catFilter);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const pr: PromotionItem = {
      id: `pr-${Date.now()}`,
      title,
      advertiser,
      phone,
      category,
      discountText,
      description,
      validUntil,
      budget: 0,
      createdAt: new Date().toISOString()
    };
    updateDb((prev) => ({ ...prev, promotions: [pr, ...prev.promotions] }));
    setShowForm(false);
    toast(t('تم نشر الإعلان الترويجي بنجاح', 'Promotion published'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-pink-600" />
          {t('الدعاية والعروض والإعلانات', 'Promotions & Advertising')}
        </h1>
        <ExcelToolbar
          fileName="motaman-promotions"
          rows={visible}
          onAdd={() => setShowForm(true)}
          addLabelAr="نشر إعلان جديد"
          addLabelEn="New Promotion"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          ['ALL', 'الكل', 'All'],
          ['monthly', 'شهري', 'Monthly'],
          ['seasonal', 'موسمي', 'Seasonal'],
          ['official_holiday', 'أعياد رسمية', 'Official Holidays'],
          ['national_occasion', 'مناسبات وطنية', 'National Occasions']
        ].map(([id, ar, en]) => (
          <button
            key={id}
            onClick={() => setCatFilter(id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border ${
              catFilter === id ? 'bg-pink-600 text-white border-pink-600' : 'bg-white border-motaman-200 text-motaman-800'
            }`}
          >
            {t(ar, en)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visible.map((pr) => (
          <div key={pr.id} className="motaman-card p-4 space-y-2 border-t-4 border-t-pink-500">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-black bg-pink-50 text-pink-700 px-2.5 py-0.5 rounded-full">
                {pr.discountText}
              </span>
              <button onClick={() => updateDb((prev) => ({ ...prev, promotions: prev.promotions.filter((x) => x.id !== pr.id) }))} className="text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-base font-black text-motaman-900">{pr.title}</h3>
            <p className="text-xs font-bold text-motaman-600">{pr.advertiser} • {t('ساري حتى:', 'Valid until:')} {pr.validUntil}</p>
            <p className="text-xs text-slate-600">{pr.description}</p>
            <ContactButtons phone={pr.phone} name={pr.advertiser} compact />
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة إعلان أو عرض ترويجي', 'New Promotion')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              <input className="motaman-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('عنوان الإعلان *', 'Title *')} required />
              <input className="motaman-input" value={advertiser} onChange={(e) => setAdvertiser(e.target.value)} placeholder={t('المعلن / التاجر *', 'Advertiser *')} required />
              <input className="motaman-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('هاتف التواصل *', 'Phone *')} required />
              <select className="motaman-input" value={category} onChange={(e) => setCategory(e.target.value as any)}>
                <option value="monthly">{t('عرض شهري', 'Monthly')}</option>
                <option value="seasonal">{t('عرض موسمي', 'Seasonal')}</option>
                <option value="official_holiday">{t('أعياد رسمية', 'Official Holiday')}</option>
                <option value="national_occasion">{t('مناسبة وطنية', 'National Occasion')}</option>
              </select>
              <input className="motaman-input" value={discountText} onChange={(e) => setDiscountText(e.target.value)} placeholder={t('مثال: خصم 20%', 'e.g. 20% Off')} />
              <input type="date" className="motaman-input" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
              <textarea className="motaman-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('وصف العرض', 'Description')} />
              <button type="submit" className="motaman-btn-primary w-full py-2.5"><Save className="w-4 h-4" />{t('نشر الإعلان', 'Publish')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
