import React, { useState } from 'react';
import { Package, Calculator, AlertTriangle, Trash2, CheckCircle2, X, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InventoryItem } from '../types';
import { TRADE_TYPES } from '../data/referenceData';
import { ExcelToolbar } from '../components/ExcelToolbar';
import { daysUntil, formatCurrency } from '../lib/contact';

export const InventoryPage: React.FC = () => {
  const { db, updateDb, lang, t, user, isOwner, addAlert, toast } = useApp();
  const [tab, setTab] = useState<'stock' | 'profit'>('stock');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [itemType, setItemType] = useState('Food Wholesale');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [supplierName, setSupplierName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<InventoryItem['paymentMethod']>('monthly');
  const [paidAmount, setPaidAmount] = useState(0);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));

  const visibleItems = isOwner
    ? db.inventory
    : db.inventory.filter((it) => it.ownerId === user?.id);

  const totalOrig = visibleItems.reduce((s, i) => s + i.originalAmount, 0);
  const totalPaid = visibleItems.reduce((s, i) => s + i.paidAmount, 0);
  const totalRem = visibleItems.reduce((s, i) => s + i.remainingAmount, 0);

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || unitPrice <= 0 || quantity <= 0) return;
    const originalAmount = quantity * unitPrice;
    const remainingAmount = Math.max(0, originalAmount - paidAmount);
    const isLate = (daysUntil(dueDate) ?? 1) < 0 && remainingAmount > 0;
    const created: InventoryItem = {
      id: `inv-${Date.now()}`,
      name: name.trim(),
      itemType,
      quantity,
      unitPrice,
      supplierMerchantName: supplierName.trim() || 'مورد خارجي',
      paymentMethod,
      originalAmount,
      paidAmount,
      remainingAmount,
      dueDate,
      status: remainingAmount === 0 ? 'paid' : isLate ? 'late' : 'partial',
      ownerId: user?.id || 'owner-1',
      createdAt: new Date().toISOString()
    };
    updateDb((prev) => ({ ...prev, inventory: [created, ...prev.inventory] }));
    if (remainingAmount > 0 && (paymentMethod === 'weekly' || paymentMethod === 'monthly')) {
      addAlert({
        titleAr: `📦 صنف جديد بدفع ${paymentMethod === 'weekly' ? 'أسبوعي' : 'شهري'}`,
        titleEn: `📦 New ${paymentMethod} payment inventory item`,
        bodyAr: `${created.name} — المتبقي ${remainingAmount.toLocaleString()} ج.م للمورد ${created.supplierMerchantName}.`,
        bodyEn: `${created.name} — Remaining ${remainingAmount.toLocaleString()} EGP to ${created.supplierMerchantName}.`,
        severity: isLate ? 'urgent' : 'info',
        sound: isLate ? 'warning' : 'chime',
        recipientName: user?.name || 'Merchant',
        category: 'payment'
      });
    }
    setShowForm(false);
    setName('');
    setQuantity(1);
    setUnitPrice(0);
    setPaidAmount(0);
    toast(t('تمت إضافة الصنف للمخزون بنجاح', 'New inventory item added'), 'success');
  };

  const handlePayBalance = (it: InventoryItem) => {
    updateDb((prev) => ({
      ...prev,
      inventory: prev.inventory.map((x) =>
        x.id === it.id ? { ...x, paidAmount: x.originalAmount, remainingAmount: 0, status: 'paid' } : x
      )
    }));
    toast(t('تم تسجيل سداد الصنف بالكامل', 'Item marked fully paid'), 'success');
  };

  const handleDelete = (id: string) => {
    updateDb((prev) => ({ ...prev, inventory: prev.inventory.filter((x) => x.id !== id) }));
    toast(t('تم حذف الصنف', 'Item deleted'), 'warning');
  };

  // Monthly Profit Calculator
  const ex = db.monthlyExpenses;
  const updateExp = (key: keyof typeof ex, val: number) => {
    updateDb((prev) => ({
      ...prev,
      monthlyExpenses: { ...prev.monthlyExpenses, [key]: val }
    }));
  };

  const grossProfit = ex.salesRevenue - ex.costOfGoods;
  const grossMargin = ex.salesRevenue > 0 ? (grossProfit / ex.salesRevenue) * 100 : 0;
  const totalFixedOpex =
    ex.rent +
    ex.salaries +
    ex.ownerSalary +
    ex.electricity +
    ex.taxes +
    ex.advertising +
    ex.spoilage +
    ex.shippingPackaging +
    ex.storageCommissions;
  const netProfit = grossProfit - totalFixedOpex;
  const netMargin = ex.salesRevenue > 0 ? (netProfit / ex.salesRevenue) * 100 : 0;
  const breakEvenSales = grossMargin > 0 ? totalFixedOpex / (grossMargin / 100) : 0;
  const reserve3Mo = totalFixedOpex * 3;
  const reserve6Mo = totalFixedOpex * 6;

  const exportRows = visibleItems.map((i) => ({
    Item: i.name,
    Type: i.itemType,
    Supplier: i.supplierMerchantName,
    Qty: i.quantity,
    UnitPrice: i.unitPrice,
    OriginalAmount: i.originalAmount,
    PaidAmount: i.paidAmount,
    Remaining: i.remainingAmount,
    Method: i.paymentMethod,
    DueDate: i.dueDate,
    Status: i.status
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-motaman-600" />
            {t('المخزون وحاسبة الأرباح الشهرية', 'Inventory & Monthly Profit')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              'المبلغ الأصلي، المدفوع، المتبقي، تنبيه التأخير الأسبوعي/الشهري، وحساب الربح الصافي ونقطة التعادل.',
              'Original/paid/remaining amounts, late payment alerts & net profit / break-even calculator.'
            )}
          </p>
        </div>
        <ExcelToolbar
          fileName="motaman-inventory"
          rows={exportRows}
          onAdd={() => setShowForm(true)}
          addLabelAr="إضافة صنف جديد"
          addLabelEn="New Item"
        />
      </div>

      {/* Tabs */}
      <div className="inline-flex bg-white p-1.5 rounded-full border border-motaman-200 shadow-sm">
        <button
          onClick={() => setTab('stock')}
          className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            tab === 'stock' ? 'bg-motaman-600 text-white shadow' : 'text-motaman-800'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          {t('المخزون والأصناف', 'Stock & Payments')}
        </button>
        <button
          onClick={() => setTab('profit')}
          className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            tab === 'profit' ? 'bg-motaman-600 text-white shadow' : 'text-motaman-800'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          {t('حساب الربح الشهري', 'Monthly Profit')}
        </button>
      </div>

      {tab === 'stock' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="motaman-card p-4 bg-motaman-50/60">
              <p className="text-xs font-bold text-motaman-700">{t('المبلغ الأصلي', 'Original Total')}</p>
              <p className="text-lg font-black text-motaman-900 mt-1">{formatCurrency(totalOrig, lang)}</p>
            </div>
            <div className="motaman-card p-4 bg-emerald-50/60 border-emerald-200">
              <p className="text-xs font-bold text-emerald-700">{t('تم سداده', 'Paid Amount')}</p>
              <p className="text-lg font-black text-emerald-900 mt-1">{formatCurrency(totalPaid, lang)}</p>
            </div>
            <div className="motaman-card p-4 bg-rose-50/60 border-rose-200">
              <p className="text-xs font-bold text-rose-700">{t('المتبقي من الأصل', 'Remaining Balance')}</p>
              <p className="text-lg font-black text-rose-900 mt-1">{formatCurrency(totalRem, lang)}</p>
            </div>
          </div>

          <div className="space-y-3">
            {visibleItems.map((item) => {
              const d = daysUntil(item.dueDate);
              const late = item.remainingAmount > 0 && d !== null && d < 0;
              return (
                <div
                  key={item.id}
                  className={`motaman-card p-4 border-s-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                    item.status === 'paid'
                      ? 'border-s-emerald-500'
                      : late
                      ? 'border-s-rose-500'
                      : 'border-s-amber-500'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-black text-motaman-900">{item.name}</h3>
                      <span className="text-[10px] font-bold bg-motaman-50 text-motaman-700 border border-motaman-200 px-2 py-0.5 rounded-full">
                        {item.itemType}
                      </span>
                      {late && (
                        <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {t('سداد متأخر!', 'Late Payment!')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {t('المورد:', 'Supplier:')} <strong>{item.supplierMerchantName}</strong> •{' '}
                      {t('الكمية:', 'Qty:')} <strong>{item.quantity}</strong> × {formatCurrency(item.unitPrice, lang)} •{' '}
                      {t('الدفع:', 'Method:')} <strong>{item.paymentMethod}</strong>
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2 text-[11px] font-bold">
                      <span className="bg-slate-100 px-2.5 py-0.5 rounded-full">
                        {t('الأصل:', 'Orig:')} {formatCurrency(item.originalAmount, lang)}
                      </span>
                      <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                        {t('المدفوع:', 'Paid:')} {formatCurrency(item.paidAmount, lang)}
                      </span>
                      <span className="bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full">
                        {t('المتبقي:', 'Rem:')} {formatCurrency(item.remainingAmount, lang)}
                      </span>
                      <span className="bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded-full">
                        {t('الاستحقاق:', 'Due:')} {item.dueDate}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.remainingAmount > 0 && (
                      <button onClick={() => handlePayBalance(item)} className="motaman-btn-primary py-1.5 px-3 text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('تسديد المتبقي', 'Settle')}
                      </button>
                    )}
                    <button onClick={() => handleDelete(item.id)} className="motaman-btn-danger py-1.5 px-2.5">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 motaman-card p-5 space-y-3">
            <h2 className="text-base font-black text-motaman-900">
              {t('بيانات الإيرادات والمصروفات الشهرية', 'Monthly Revenue & Expenses')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'salesRevenue', ar: 'إجمالي المبيعات الشهرية', en: 'Monthly Sales Revenue' },
                { key: 'costOfGoods', ar: 'تكلفة شراء البضاعة', en: 'Cost of Goods Sold' },
                { key: 'rent', ar: 'الإيجار', en: 'Rent' },
                { key: 'salaries', ar: 'رواتب الموظفين', en: 'Staff Salaries' },
                { key: 'ownerSalary', ar: 'راتبك الثابت كمالك', en: 'Fixed Owner Salary' },
                { key: 'electricity', ar: 'كهرباء ومرافق', en: 'Electricity & Utilities' },
                { key: 'taxes', ar: 'ضرائب متوقعة', en: 'Taxes' },
                { key: 'advertising', ar: 'إعلانات وتسويق', en: 'Advertising' },
                { key: 'spoilage', ar: 'توالف وهالك', en: 'Spoilage' },
                { key: 'shippingPackaging', ar: 'شحن وتغليف', en: 'Shipping & Packaging' },
                { key: 'storageCommissions', ar: 'تخزين وعمولات منصات', en: 'Storage & Commissions' }
              ].map((field) => (
                <div key={field.key}>
                  <label className="motaman-label">{t(field.ar, field.en)}</label>
                  <input
                    type="number"
                    className="motaman-input"
                    value={ex[field.key as keyof typeof ex]}
                    onChange={(e) => updateExp(field.key as keyof typeof ex, Number(e.target.value) || 0)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="motaman-card p-5 hero-gradient text-white">
              <p className="text-xs font-bold text-sky-100">{t('صافي الربح الشهري الحقيقي', 'Net Monthly Profit')}</p>
              <p className="text-3xl font-black mt-1">{formatCurrency(netProfit, lang)}</p>
              <p className="text-xs text-sky-100 mt-1">
                {t(`هامش صافي الربح: ${netMargin.toFixed(1)}%`, `Net Profit Margin: ${netMargin.toFixed(1)}%`)}
              </p>
            </div>
            <div className="motaman-card p-4 space-y-2.5 text-xs font-bold">
              <div className="flex justify-between">
                <span className="text-slate-600">{t('إجمالي الربح (قبل المصروفات)', 'Gross Profit')}</span>
                <span className="text-motaman-900">{formatCurrency(grossProfit, lang)} ({grossMargin.toFixed(1)}%)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">{t('إجمالي المصروفات التشغيلية', 'Total Operating Expenses')}</span>
                <span className="text-rose-600">{formatCurrency(totalFixedOpex, lang)}</span>
              </div>
              <div className="flex justify-between border-t border-motaman-100 pt-2">
                <span className="text-motaman-800">{t('نقطة التعادل الشهرية', 'Monthly Break-Even Sales')}</span>
                <span className="text-motaman-700 font-black">{formatCurrency(breakEvenSales, lang)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">{t('احتياطي طوارئ 3 أشهر', '3-Month Emergency Reserve')}</span>
                <span className="text-emerald-700">{formatCurrency(reserve3Mo, lang)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">{t('احتياطي طوارئ 6 أشهر', '6-Month Emergency Reserve')}</span>
                <span className="text-emerald-700">{formatCurrency(reserve6Mo, lang)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-motaman-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="hero-gradient px-5 py-4 text-white flex items-center justify-between">
              <h2 className="font-black text-base">{t('إضافة صنف جديد للمخزون', 'Add New Inventory Item')}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="p-5 space-y-3">
              <div>
                <label className="motaman-label">{t('اسم الصنف *', 'Item Name *')}</label>
                <input className="motaman-input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('نوع الصنف', 'Type')}</label>
                  <select className="motaman-input" value={itemType} onChange={(e) => setItemType(e.target.value)}>
                    {TRADE_TYPES.map((tr) => (
                      <option key={tr.id} value={tr.id}>{t(tr.ar, tr.en)}</option>
                    ))}
                    {(db.customTradeTypes || []).map((tr) => (
                      <option key={tr.id} value={tr.ar}>{t(tr.ar, tr.en)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="motaman-label">{t('اسم التاجر المورد *', 'Supplier Merchant *')}</label>
                  <input
                    className="motaman-input"
                    list="suppliers-list"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    required
                  />
                  <datalist id="suppliers-list">
                    {db.merchants.map((m) => (
                      <option key={m.id} value={m.name} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="motaman-label">{t('الكمية', 'Quantity')}</label>
                  <input type="number" min={1} className="motaman-input" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
                </div>
                <div>
                  <label className="motaman-label">{t('سعر الوحدة', 'Unit Price')}</label>
                  <input type="number" min={0} className="motaman-input" value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} />
                </div>
                <div>
                  <label className="motaman-label">{t('المدفوع', 'Paid')}</label>
                  <input type="number" min={0} className="motaman-input" value={paidAmount} onChange={(e) => setPaidAmount(Number(e.target.value))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="motaman-label">{t('طريقة التعامل / السداد', 'Payment Method')}</label>
                  <select className="motaman-input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)}>
                    <option value="cash">{t('نقداً', 'Cash')}</option>
                    <option value="weekly">{t('أسبوعي', 'Weekly')}</option>
                    <option value="monthly">{t('شهري', 'Monthly')}</option>
                    <option value="installment">{t('أقساط', 'Installment')}</option>
                    <option value="bank">{t('تحويل بنكي', 'Bank')}</option>
                  </select>
                </div>
                <div>
                  <label className="motaman-label">{t('تاريخ الاستحقاق', 'Due Date')}</label>
                  <input type="date" className="motaman-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
              <div className="rounded-2xl bg-motaman-50 p-3 text-xs font-bold text-motaman-900 flex justify-between">
                <span>{t('الإجمالي:', 'Total:')} {formatCurrency(quantity * unitPrice, lang)}</span>
                <span>{t('المتبقي:', 'Remaining:')} {formatCurrency(Math.max(0, quantity * unitPrice - paidAmount), lang)}</span>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="motaman-btn-secondary py-2 px-4 text-xs">{t('إلغاء', 'Cancel')}</button>
                <button type="submit" className="motaman-btn-primary py-2 px-5 text-xs">
                  <Save className="w-3.5 h-3.5" />
                  {t('حفظ الصنف', 'Save Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
