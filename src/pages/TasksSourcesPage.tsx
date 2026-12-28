import React, { useState } from 'react';
import { ClipboardList, MapPin, CheckCircle2, Circle, Trash2, X, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTask, GoodsSource } from '../types';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { ContactButtons } from '../components/ContactButtons';

export const TasksPage: React.FC = () => {
  const { db, updateDb, t, user, toast } = useApp();
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AppTask['category']>('sales');
  const [relatedMerchant, setRelatedMerchant] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<AppTask['priority']>('medium');

  const visible = db.tasks.filter((x) => catFilter === 'ALL' || x.category === catFilter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: AppTask = {
      id: `t-${Date.now()}`,
      title: title.trim(),
      category,
      relatedMerchant,
      dueDate,
      priority,
      done: false,
      ownerId: user?.id || 'owner-1'
    };
    updateDb((prev) => ({ ...prev, tasks: [item, ...prev.tasks] }));
    setShowForm(false);
    setTitle('');
    toast(t('تمت إضافة المهمة بنجاح', 'Task added'), 'success');
  };

  const toggleDone = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      tasks: prev.tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x))
    }));
  };

  const del = (id: string) => {
    updateDb((prev) => ({ ...prev, tasks: prev.tasks.filter((x) => x.id !== id) }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-motaman-600" />
            {t('المهام (مبيعات، مرتجعات، حسابات، استيراد وتصدير)', 'Tasks — Sales, Returns, Export & Import')}
          </h1>
        </div>
        <ExcelToolbar
          fileName="motaman-tasks"
          rows={visible.map((x) => ({ Title: x.title, Category: x.category, Merchant: x.relatedMerchant, DueDate: x.dueDate, Done: x.done ? 'Yes' : 'No' }))}
          onAdd={() => setShowForm(true)}
          addLabelAr="إضافة مهمة"
          addLabelEn="Add Task"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          ['ALL', 'الكل', 'All'],
          ['sales', 'مبيعات', 'Sales'],
          ['returns', 'مرتجعات', 'Returns'],
          ['accounts', 'حسابات', 'Accounts'],
          ['new_addition', 'إضافات جديدة', 'Additions'],
          ['export', 'تصدير للخارج', 'Export Abroad'],
          ['import', 'استيراد من الخارج', 'Import Abroad']
        ].map(([id, ar, en]) => (
          <button
            key={id}
            onClick={() => setCatFilter(id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border ${
              catFilter === id ? 'bg-motaman-600 text-white border-motaman-600' : 'bg-white border-motaman-200 text-motaman-800'
            }`}
          >
            {t(ar, en)}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {visible.map((task) => (
          <div key={task.id} className="motaman-card p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <button onClick={() => toggleDone(task.id)} className="mt-0.5 text-motaman-600">
                {task.done ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5" />}
              </button>
              <div>
                <p className={`text-sm font-black ${task.done ? 'line-through text-slate-400' : 'text-motaman-900'}`}>
                  {task.title}
                </p>
                <p className="text-[11px] text-slate-500">
                  {task.category} • {task.relatedMerchant || '-'} • {task.dueDate}
                </p>
              </div>
            </div>
            <button onClick={() => del(task.id)} className="motaman-btn-danger py-1.5 px-2.5">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة مهمة جديدة', 'Add New Task')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3">
              <input className="motaman-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('عنوان المهمة *', 'Task Title *')} required />
              <select className="motaman-input" value={category} onChange={(e) => setCategory(e.target.value as any)}>
                <option value="sales">{t('مبيعات', 'Sales')}</option>
                <option value="returns">{t('مرتجعات', 'Returns')}</option>
                <option value="accounts">{t('حسابات', 'Accounts')}</option>
                <option value="new_addition">{t('إضافة جديدة', 'New Addition')}</option>
                <option value="export">{t('تصدير للخارج', 'Export Abroad')}</option>
                <option value="import">{t('استيراد من الخارج', 'Import Abroad')}</option>
              </select>
              <input className="motaman-input" value={relatedMerchant} onChange={(e) => setRelatedMerchant(e.target.value)} placeholder={t('التاجر المرتبط', 'Related Merchant')} />
              <div className="grid grid-cols-2 gap-2.5">
                <input type="date" className="motaman-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                <select className="motaman-input" value={priority} onChange={(e) => setPriority(e.target.value as any)}>
                  <option value="high">{t('أولوية عالية', 'High')}</option>
                  <option value="medium">{t('متوسطة', 'Medium')}</option>
                  <option value="low">{t('عادية', 'Low')}</option>
                </select>
              </div>
              <button type="submit" className="motaman-btn-primary w-full py-2.5"><Save className="w-4 h-4" />{t('حفظ', 'Save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const GoodsSourcesPage: React.FC = () => {
  const { db, updateDb, t, toast } = useApp();
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState<GoodsSource['region']>('Lower Egypt');
  const [governorate, setGovernorate] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const visible = db.goodsSources.filter((x) => regionFilter === 'ALL' || x.region === regionFilter);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const created: GoodsSource = {
      id: `gs-${Date.now()}`,
      name: name.trim(),
      region,
      governorate: governorate.trim(),
      specialty: specialty.trim(),
      address: address.trim(),
      phone: phone.trim()
    };
    updateDb((prev) => ({ ...prev, goodsSources: [created, ...prev.goodsSources] }));
    setShowForm(false);
    setName('');
    toast(t('تم إضافة مصدر البضائع', 'Goods source added'), 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-motaman-600" />
            {t('مصادر شراء البضائع (بحري، قبلي، الخارج)', 'Goods Sources (Lower, Upper Egypt & Abroad)')}
          </h1>
        </div>
        <ExcelToolbar
          fileName="motaman-goods-sources"
          rows={visible.map((x) => ({ Name: x.name, Region: x.region, Governorate: x.governorate, Specialty: x.specialty, Address: x.address, Phone: x.phone }))}
          onAdd={() => setShowForm(true)}
          addLabelAr="إضافة مصدر"
          addLabelEn="Add Source"
        />
      </div>

      <div className="flex gap-2">
        {[
          ['ALL', 'الكل', 'All'],
          ['Lower Egypt', 'وجه بحري', 'Lower Egypt'],
          ['Upper Egypt', 'وجه قبلي', 'Upper Egypt'],
          ['Abroad', 'خارج مصر', 'Abroad']
        ].map(([id, ar, en]) => (
          <button
            key={id}
            onClick={() => setRegionFilter(id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold border ${
              regionFilter === id ? 'bg-motaman-600 text-white border-motaman-600' : 'bg-white border-motaman-200 text-motaman-800'
            }`}
          >
            {t(ar, en)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visible.map((s) => (
          <div key={s.id} className="motaman-card p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-motaman-900">{s.name}</h3>
                <p className="text-xs font-bold text-motaman-600">{s.region} • {s.governorate}</p>
                <p className="text-xs text-slate-600 mt-1">{s.specialty}</p>
                <p className="text-[11px] text-slate-400">{s.address}</p>
              </div>
              <button
                onClick={() => updateDb((prev) => ({ ...prev, goodsSources: prev.goodsSources.filter((x) => x.id !== s.id) }))}
                className="text-rose-500 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <ContactButtons phone={s.phone} name={s.name} compact />
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة مصدر بضائع', 'Add Goods Source')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              <input className="motaman-input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('اسم المصدر / المصنع *', 'Source Name *')} required />
              <select className="motaman-input" value={region} onChange={(e) => setRegion(e.target.value as any)}>
                <option value="Lower Egypt">{t('محافظات وجه بحري', 'Lower Egypt')}</option>
                <option value="Upper Egypt">{t('محافظات وجه قبلي', 'Upper Egypt')}</option>
                <option value="Abroad">{t('خارج مصر (استيراد)', 'Abroad')}</option>
              </select>
              <input className="motaman-input" value={governorate} onChange={(e) => setGovernorate(e.target.value)} placeholder={t('المحافظة / الدولة', 'Governorate / Country')} />
              <input className="motaman-input" value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder={t('التخصص / البضاعة', 'Specialty')} />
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
