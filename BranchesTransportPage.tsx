import React, { useMemo, useState } from 'react';
import { Building2, Truck, Trash2, X, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Branch, TransportPlan } from '../types';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { ContactButtons } from '../components/ContactButtons';
import { formatCurrency } from '../lib/contact';

export const BranchesPage: React.FC = () => {
  const { db, updateDb, lang, t, toast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [expectedCapital, setExpectedCapital] = useState(300000);
  const [productNature, setProductNature] = useState('');
  const [deliveryMonthlySalary, setDeliveryMonthlySalary] = useState(8000);
  const [phone, setPhone] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const br: Branch = {
      id: `br-${Date.now()}`,
      name: name.trim(),
      location: location.trim(),
      expectedCapital,
      productNature: productNature.trim(),
      deliveryMonthlySalary,
      phone: phone.trim(),
      whatsapp: phone.trim(),
      status: 'planning',
      createdAt: new Date().toISOString()
    };
    updateDb((prev) => ({ ...prev, branches: [br, ...prev.branches] }));
    setShowForm(false);
    setName('');
    toast(t('تم حفظ بيانات الفرع الجديد', 'New branch saved'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-motaman-600" />
            {t('فتح فرع جديد', 'Open a New Branch')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('الاسم، الموقع، رأس المال المتوقع، طبيعة المنتجات، وتكلفة الدليفري كراتب شهري.', 'Name, location, capital, products & salaried delivery cost.')}
          </p>
        </div>
        <ExcelToolbar
          fileName="motaman-branches"
          rows={db.branches.map((b) => ({ Name: b.name, Location: b.location, Capital: b.expectedCapital, Products: b.productNature, DeliverySalary: b.deliveryMonthlySalary, Phone: b.phone }))}
          onAdd={() => setShowForm(true)}
          addLabelAr="إضافة فرع"
          addLabelEn="Add Branch"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {db.branches.map((b) => (
          <div key={b.id} className="motaman-card p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-black text-motaman-900">{b.name}</h3>
                <p className="text-xs text-slate-500">{b.location}</p>
              </div>
              <button
                onClick={() => updateDb((prev) => ({ ...prev, branches: prev.branches.filter((x) => x.id !== b.id) }))}
                className="text-rose-500 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <div className="rounded-xl bg-motaman-50 p-2">
                <p className="text-[10px] text-slate-500">{t('رأس المال المتوقع', 'Expected Capital')}</p>
                <p className="text-motaman-900">{formatCurrency(b.expectedCapital, lang)}</p>
              </div>
              <div className="rounded-xl bg-sky-50 p-2">
                <p className="text-[10px] text-slate-500">{t('راتب الدليفري الشهري', 'Delivery Salary')}</p>
                <p className="text-sky-900">{formatCurrency(b.deliveryMonthlySalary, lang)}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600">{t('طبيعة المنتجات:', 'Products:')} <strong>{b.productNature}</strong></p>
            <ContactButtons phone={b.whatsapp || b.phone} name={b.name} compact />
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة فرع جديد', 'New Branch')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              <input className="motaman-input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('اسم الفرع *', 'Branch Name *')} required />
              <input className="motaman-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t('الموقع / العنوان *', 'Location *')} required />
              <input className="motaman-input" value={productNature} onChange={(e) => setProductNature(e.target.value)} placeholder={t('طبيعة المنتجات', 'Product Nature')} required />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="motaman-label">{t('رأس المال', 'Capital')}</label>
                  <input type="number" className="motaman-input" value={expectedCapital} onChange={(e) => setExpectedCapital(Number(e.target.value))} />
                </div>
                <div>
                  <label className="motaman-label">{t('راتب الدليفري/شهر', 'Delivery Salary')}</label>
                  <input type="number" className="motaman-input" value={deliveryMonthlySalary} onChange={(e) => setDeliveryMonthlySalary(Number(e.target.value))} />
                </div>
              </div>
              <input className="motaman-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('هاتف / واتساب الفرع *', 'Phone / WhatsApp *')} required />
              <button type="submit" className="motaman-btn-primary w-full py-2.5"><Save className="w-4 h-4" />{t('حفظ الفرع', 'Save Branch')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const TransportPlanPage: React.FC = () => {
  const { db, updateDb, lang, t, toast } = useApp();
  const [dealTitle, setDealTitle] = useState('');
  const [merchantName, setMerchantName] = useState(db.merchants[0]?.name || '');
  const [goodsValue, setGoodsValue] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [loadingCost, setLoadingCost] = useState(0);
  const [payer, setPayer] = useState<'buying_merchant' | 'large_merchant'>('buying_merchant');
  const [vehicleOwner, setVehicleOwner] = useState<'large_merchant' | 'buying_merchant'>('large_merchant');

  const transportCost = useMemo(() => {
    if (!distanceKm || distanceKm <= 0) return 0;
    const ratePerKm = vehicleOwner === 'large_merchant' ? 55 : 42;
    return Math.round(distanceKm * ratePerKm);
  }, [distanceKm, vehicleOwner]);

  const finalSettledAmount = useMemo(() => {
    const totalLogistics = transportCost + (loadingCost || 0);
    if ((goodsValue || 0) <= 0 && totalLogistics <= 0) return 0;
    // If buying merchant paid → deduct from amount owed to large merchant.
    // If large merchant bears cost → add transport & loading to invoice amount.
    return payer === 'buying_merchant'
      ? Math.max(0, (goodsValue || 0) - totalLogistics)
      : (goodsValue || 0) + totalLogistics;
  }, [goodsValue, loadingCost, payer, transportCost]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const plan: TransportPlan = {
      id: `tp-${Date.now()}`,
      dealTitle: dealTitle.trim() || `شحنة ${merchantName}`,
      merchantName,
      goodsValue,
      transportCost,
      loadingCost,
      payer,
      vehicleOwner,
      finalSettledAmount,
      distanceKm,
      createdAt: new Date().toISOString()
    };
    updateDb((prev) => ({ ...prev, transportPlans: [plan, ...prev.transportPlans] }));
    setDealTitle('');
    toast(t('تم حفظ خطة النقل والتحميل والتسوية المالية', 'Transport & loading plan saved'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-indigo-600" />
            {t('خطة النقل والتحميل والسداد', 'Transport, Loading & Payment Plan')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              'حدد من يتحمل النقل والتحميل (تُخصم من المبلغ أو تُضاف عليه) وملكية السيارات لحساب التكلفة.',
              'Define who pays transport/loading (deducted vs added) and vehicle ownership to compute costs.'
            )}
          </p>
        </div>
        <ExcelToolbar
          fileName="motaman-transport-plans"
          rows={db.transportPlans.map((p) => ({
            Deal: p.dealTitle,
            Merchant: p.merchantName,
            GoodsValue: p.goodsValue,
            Transport: p.transportCost,
            Loading: p.loadingCost,
            Payer: p.payer,
            VehicleOwner: p.vehicleOwner,
            FinalAmount: p.finalSettledAmount
          }))}
        />
      </div>

      <form onSubmit={handleSave} className="motaman-card p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="motaman-label">{t('اسم الشحنة / الاتفاق', 'Shipment Title')}</label>
            <input className="motaman-input" value={dealTitle} onChange={(e) => setDealTitle(e.target.value)} required />
          </div>
          <div>
            <label className="motaman-label">{t('التاجر', 'Merchant')}</label>
            <select className="motaman-input" value={merchantName} onChange={(e) => setMerchantName(e.target.value)}>
              {db.merchants.map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="motaman-label">{t('قيمة البضاعة (ج.م)', 'Goods Value')}</label>
            <input type="number" className="motaman-input" value={goodsValue} onChange={(e) => setGoodsValue(Number(e.target.value))} />
          </div>
          <div>
            <label className="motaman-label">{t('المسافة (كم)', 'Distance (km)')}</label>
            <input type="number" className="motaman-input" value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value))} />
          </div>
          <div>
            <label className="motaman-label">{t('تكلفة التحميل (ج.م)', 'Loading Cost')}</label>
            <input type="number" className="motaman-input" value={loadingCost} onChange={(e) => setLoadingCost(Number(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="motaman-label">{t('من يدفع النقل والتحميل؟', 'Who pays transport & loading?')}</label>
            <select className="motaman-input" value={payer} onChange={(e) => setPayer(e.target.value as any)}>
              <option value="buying_merchant">{t('التاجر المشتري (تُخصم من المبلغ)', 'Buying Merchant (deducted from amount)')}</option>
              <option value="large_merchant">{t('التاجر الكبير (تُضاف على المبلغ)', 'Large Merchant (added to amount)')}</option>
            </select>
          </div>
          <div>
            <label className="motaman-label">{t('ملكية سيارات النقل', 'Transport Vehicle Owner')}</label>
            <select className="motaman-input" value={vehicleOwner} onChange={(e) => setVehicleOwner(e.target.value as any)}>
              <option value="large_merchant">{t('سيارات التاجر الكبير', 'Large Merchant Vehicles')}</option>
              <option value="buying_merchant">{t('سيارات التاجر المشتري', 'Buying Merchant Vehicles')}</option>
            </select>
          </div>
        </div>

        <div className="rounded-2xl bg-motaman-50 border border-motaman-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[11px] font-bold text-slate-500">{t('تكلفة النقل المحسوبة', 'Calculated Transport')}</p>
            <p className="text-lg font-black text-motaman-800">{formatCurrency(transportCost, lang)}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500">{t('إجمالي النقل + التحميل', 'Total Logistics')}</p>
            <p className="text-lg font-black text-indigo-700">{formatCurrency(transportCost + loadingCost, lang)}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500">{t('صافي التسوية النهائية', 'Final Settled Amount')}</p>
            <p className="text-lg font-black text-emerald-700">{formatCurrency(finalSettledAmount, lang)}</p>
          </div>
        </div>

        <button type="submit" className="motaman-btn-primary w-full py-3">
          <Save className="w-4 h-4" />
          {t('حفظ خطة النقل والتحميل', 'Save Transport Plan')}
        </button>
      </form>

      <div className="space-y-2.5">
        {db.transportPlans.map((p) => (
          <div key={p.id} className="motaman-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-motaman-900">{p.dealTitle}</h3>
              <p className="text-xs text-slate-500">
                {p.merchantName} • {p.distanceKm} كم •{' '}
                {p.payer === 'buying_merchant'
                  ? t('خُصمت من المبلغ', 'Deducted from total')
                  : t('أُضيفت على المبلغ', 'Added to total')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-black text-emerald-700">{formatCurrency(p.finalSettledAmount, lang)}</span>
              <button
                onClick={() => updateDb((prev) => ({ ...prev, transportPlans: prev.transportPlans.filter((x) => x.id !== p.id) }))}
                className="text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
