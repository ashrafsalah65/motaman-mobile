import React, { useState } from 'react';
import { Store, Plane, Train, Bus, PhoneCall, MapPin, Plus, X, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIRLINES_AND_FLIGHTS, BUS_COMPANIES, EMERGENCY_NUMBERS, TRAIN_TIMETABLES } from '../data/referenceData';
import { ContactButtons } from '../components/ContactButtons';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { makePhoneCall } from '../lib/contact';

export const AdditionalMarketsPage: React.FC = () => {
  const { db, updateDb, t, toast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [nameAr, setNameAr] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDb((prev) => ({
      ...prev,
      additionalMarkets: [
        ...prev.additionalMarkets,
        {
          id: `mk-${Date.now()}`,
          nameAr: nameAr.trim(),
          nameEn: nameAr.trim(),
          governorate,
          specialtyAr: specialty,
          specialtyEn: specialty,
          address,
          phone
        }
      ]
    }));
    setShowForm(false);
    toast(t('تم إضافة السوق بنجاح', 'Market added'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
          <Store className="w-6 h-6 text-teal-600" />
          {t('الأسواق الإضافية (العبور، أكتوبر، بني سويف، المنيا، بورسعيد)', 'Additional Markets')}
        </h1>
        <ExcelToolbar
          fileName="motaman-additional-markets"
          rows={db.additionalMarkets.map((m) => ({ Name: m.nameEn, NameAr: m.nameAr, Governorate: m.governorate, Address: m.address, Phone: m.phone }))}
          onAdd={() => setShowForm(true)}
          addLabelAr="إضافة سوق"
          addLabelEn="Add Market"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {db.additionalMarkets.map((mk) => (
          <div key={mk.id} className="motaman-card p-4 space-y-2">
            <h3 className="text-base font-black text-motaman-900">{t(mk.nameAr, mk.nameEn)}</h3>
            <p className="text-xs font-bold text-teal-700">{mk.governorate} • {t(mk.specialtyAr, mk.specialtyEn)}</p>
            <p className="text-xs text-slate-600 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-motaman-500 shrink-0" />
              {mk.address}
            </p>
            <div className="pt-1 flex items-center justify-between gap-2">
              <span className="text-xs font-black text-motaman-800">{mk.phone}</span>
              <ContactButtons phone={mk.phone} name={t(mk.nameAr, mk.nameEn)} compact />
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة سوق جديد', 'Add Market')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              <input className="motaman-input" value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder={t('اسم السوق *', 'Market Name *')} required />
              <input className="motaman-input" value={governorate} onChange={(e) => setGovernorate(e.target.value)} placeholder={t('المحافظة', 'Governorate')} />
              <input className="motaman-input" value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder={t('التخصص', 'Specialty')} />
              <input className="motaman-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder={t('العنوان', 'Address')} />
              <input className="motaman-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('رقم الهاتف', 'Phone')} />
              <button type="submit" className="motaman-btn-primary w-full py-2.5"><Save className="w-4 h-4" />{t('حفظ', 'Save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const TravelPage: React.FC = () => {
  const { t } = useApp();
  const [tab, setTab] = useState<'bus' | 'air' | 'train'>('bus');

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
          <Plane className="w-6 h-6 text-cyan-600" />
          {t('النقل والسفر والطيران والقطارات', 'Transport, Flights & Trains')}
        </h1>
        <ExcelToolbar
          fileName="motaman-travel-directory"
          rows={
            tab === 'bus'
              ? BUS_COMPANIES.map((b) => ({ Company: b.nameEn, Routes: b.routeEn, Location: b.locationEn, Phone: b.phone }))
              : tab === 'air'
              ? AIRLINES_AND_FLIGHTS.map((a) => ({ Airline: a.nameEn, Type: a.typeEn, Routes: a.routesEn, Phone: a.phone }))
              : TRAIN_TIMETABLES
          }
        />
      </div>

      <div className="inline-flex bg-white p-1.5 rounded-full border border-motaman-200 shadow-sm">
        <button onClick={() => setTab('bus')} className={`rounded-full px-4 py-2 text-xs font-extrabold flex items-center gap-1.5 ${tab === 'bus' ? 'bg-motaman-600 text-white' : 'text-motaman-800'}`}>
          <Bus className="w-3.5 h-3.5" />{t('الأتوبيسات', 'Buses')}
        </button>
        <button onClick={() => setTab('air')} className={`rounded-full px-4 py-2 text-xs font-extrabold flex items-center gap-1.5 ${tab === 'air' ? 'bg-motaman-600 text-white' : 'text-motaman-800'}`}>
          <Plane className="w-3.5 h-3.5" />{t('الطيران والداخلي', 'Airlines')}
        </button>
        <button onClick={() => setTab('train')} className={`rounded-full px-4 py-2 text-xs font-extrabold flex items-center gap-1.5 ${tab === 'train' ? 'bg-motaman-600 text-white' : 'text-motaman-800'}`}>
          <Train className="w-3.5 h-3.5" />{t('مواعيد القطارات', 'Trains')}
        </button>
      </div>

      {tab === 'bus' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BUS_COMPANIES.map((b) => (
            <div key={b.nameEn} className="motaman-card p-4 space-y-1.5">
              <h3 className="text-sm font-black text-motaman-900">{t(b.nameAr, b.nameEn)}</h3>
              <p className="text-xs font-bold text-motaman-600">{t(b.routeAr, b.routeEn)}</p>
              <p className="text-xs text-slate-600"><strong>{t('المكان:', 'Location:')}</strong> {t(b.locationAr, b.locationEn)}</p>
              <p className="text-xs text-slate-600"><strong>{t('كيفية الوصول:', 'How to get there:')}</strong> {t(b.howToGetAr, b.howToGetEn)}</p>
              <button onClick={() => makePhoneCall(b.phone)} className="motaman-btn-call py-1.5 px-3 mt-1">{b.phone}</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'air' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {AIRLINES_AND_FLIGHTS.map((a) => (
            <div key={a.nameEn} className="motaman-card p-4 space-y-1.5">
              <span className="text-[10px] font-bold bg-cyan-50 text-cyan-800 px-2 py-0.5 rounded-full">{t(a.typeAr, a.typeEn)}</span>
              <h3 className="text-sm font-black text-motaman-900">{t(a.nameAr, a.nameEn)}</h3>
              <p className="text-xs text-slate-600">{t(a.routesAr, a.routesEn)}</p>
              <button onClick={() => makePhoneCall(a.phone)} className="motaman-btn-call py-1.5 px-3 mt-1">{a.phone}</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'train' && (
        <div className="motaman-card p-4 overflow-x-auto">
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr className="bg-motaman-50 text-motaman-900 font-extrabold">
                <th className="p-2.5 text-start">{t('الخط', 'Line')}</th>
                <th className="p-2.5 text-start">{t('رقم القطار', 'Train #')}</th>
                <th className="p-2.5 text-start">{t('مواعيد القيام', 'Departures')}</th>
                <th className="p-2.5 text-start">{t('المدة', 'Duration')}</th>
                <th className="p-2.5 text-start">{t('المحطة', 'Station')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-motaman-100">
              {TRAIN_TIMETABLES.map((tr) => (
                <tr key={tr.lineEn}>
                  <td className="p-2.5 font-black text-motaman-900">{t(tr.lineAr, tr.lineEn)}</td>
                  <td className="p-2.5 font-bold text-slate-700">{tr.trainNo}</td>
                  <td className="p-2.5 text-motaman-700 font-bold">{tr.depart}</td>
                  <td className="p-2.5">{tr.duration}</td>
                  <td className="p-2.5">{tr.stationAr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const EmergencyPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-rose-700 flex items-center gap-2">
          <PhoneCall className="w-6 h-6" />
          {t('أرقام الطوارئ والخدمات السريعة', 'Emergency Phone Numbers')}
        </h1>
        <ExcelToolbar fileName="motaman-emergency-numbers" rows={EMERGENCY_NUMBERS} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {EMERGENCY_NUMBERS.map((em) => (
          <button
            key={em.number}
            onClick={() => makePhoneCall(em.number)}
            className="motaman-card-hover p-4 flex items-center justify-between gap-3 text-start border-s-4 border-s-rose-500"
          >
            <div>
              <p className="text-sm font-black text-motaman-900">{t(em.nameAr, em.nameEn)}</p>
              <p className="text-[11px] font-bold text-slate-500 capitalize">{em.category}</p>
            </div>
            <span className="rounded-full bg-rose-600 text-white px-3.5 py-1.5 text-sm font-black tracking-wide shrink-0 shadow">
              {em.number}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
