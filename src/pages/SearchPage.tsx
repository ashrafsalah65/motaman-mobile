import React, { useMemo, useState } from 'react';
import { Search, Users, Store, Package, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactButtons } from '../components/ContactButtons';
import { ExcelToolbar } from '../components/ExcelToolbar';

export const SearchPage: React.FC = () => {
  const { db, t, user, isOwner, setRoute, setSelectedMerchantId } = useApp();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const merchants = useMemo(() => {
    const scope = isOwner
      ? db.merchants
      : db.merchants.filter((m) => m.ownerUserId === user?.id || m.id === user?.merchantId || m.isDistinguished);
    if (!q) return scope;
    return scope.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.tradeName.toLowerCase().includes(q) ||
        m.primaryPhone.includes(q) ||
        m.backupPhone.includes(q) ||
        m.address.toLowerCase().includes(q) ||
        m.zone.toLowerCase().includes(q) ||
        m.tradeType.toLowerCase().includes(q)
    );
  }, [db.merchants, isOwner, q, user]);

  const customers = useMemo(() => {
    if (!q) return db.customerDeals;
    return db.customerDeals.filter(
      (c) =>
        c.customerName.toLowerCase().includes(q) ||
        c.customerPhone.includes(q) ||
        c.tradeType.toLowerCase().includes(q) ||
        c.itemDescription.toLowerCase().includes(q)
    );
  }, [db.customerDeals, q]);

  const markets = useMemo(() => {
    if (!q) return db.additionalMarkets;
    return db.additionalMarkets.filter(
      (mk) =>
        mk.nameAr.toLowerCase().includes(q) ||
        mk.nameEn.toLowerCase().includes(q) ||
        mk.phone.includes(q) ||
        mk.address.toLowerCase().includes(q)
    );
  }, [db.additionalMarkets, q]);

  const items = useMemo(() => {
    if (!q) return db.inventory;
    return db.inventory.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.supplierMerchantName.toLowerCase().includes(q) ||
        it.itemType.toLowerCase().includes(q)
    );
  }, [db.inventory, q]);

  const exportRows = merchants.map((m) => ({
    Type: 'Merchant',
    Name: m.name,
    Phone: m.primaryPhone,
    Address: m.address,
    Zone: m.zone
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
          <Search className="w-6 h-6 text-motaman-600" />
          {t('البحث الشامل', 'Global Search')}
        </h1>
        <ExcelToolbar fileName="motaman-search-results" rows={exportRows} />
      </div>

      <div className="relative">
        <Search className="w-5 h-5 text-motaman-500 absolute top-3.5 start-4" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(
            'ابحث بالاسم، رقم الهاتف، العنوان، المنطقة أو نوع التجارة...',
            'Search by name, phone number, address, zone or trade type...'
          )}
          className="motaman-input ps-12 py-3.5 text-sm shadow-sm"
        />
      </div>

      {/* Merchants */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-motaman-800 flex items-center gap-1.5">
          <Users className="w-4 h-4" />
          {t(`التجار (${merchants.length})`, `Merchants (${merchants.length})`)}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {merchants.map((m) => (
            <div
              key={m.id}
              onClick={() => {
                setSelectedMerchantId(m.id);
                setRoute('merchants');
              }}
              className="motaman-card-hover p-3.5 flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-sm font-black text-motaman-900 truncate">{m.name}</p>
                <p className="text-xs text-slate-500 truncate">{m.primaryPhone} • {m.zone}</p>
                <p className="text-[11px] text-slate-400 truncate">{m.address}</p>
              </div>
              <ContactButtons phone={m.primaryPhone} name={m.name} compact />
            </div>
          ))}
        </div>
      </section>

      {/* Customers */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-motaman-800 flex items-center gap-1.5">
          <ShoppingBag className="w-4 h-4" />
          {t(`العملاء والأقساط (${customers.length})`, `Customers (${customers.length})`)}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {customers.map((c) => (
            <div key={c.id} className="motaman-card p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black text-motaman-900">{c.customerName}</p>
                <p className="text-xs text-slate-500">{c.customerPhone} • {c.tradeType}</p>
              </div>
              <ContactButtons phone={c.customerPhone} name={c.customerName} compact />
            </div>
          ))}
        </div>
      </section>

      {/* Markets & Inventory */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="space-y-2">
          <h2 className="text-sm font-black text-motaman-800 flex items-center gap-1.5">
            <Store className="w-4 h-4" />
            {t(`الأسواق (${markets.length})`, `Markets (${markets.length})`)}
          </h2>
          {markets.map((mk) => (
            <div key={mk.id} className="motaman-card p-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-black text-motaman-900">{t(mk.nameAr, mk.nameEn)}</p>
                <p className="text-[11px] text-slate-500">{mk.address}</p>
              </div>
              <ContactButtons phone={mk.phone} compact />
            </div>
          ))}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-motaman-800 flex items-center gap-1.5">
            <Package className="w-4 h-4" />
            {t(`الأصناف (${items.length})`, `Inventory Items (${items.length})`)}
          </h2>
          {items.map((it) => (
            <div key={it.id} className="motaman-card p-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-black text-motaman-900">{it.name}</p>
                <p className="text-[11px] text-slate-500">{it.supplierMerchantName} • {it.quantity}</p>
              </div>
              <span className="text-xs font-black text-motaman-700">{it.unitPrice.toLocaleString()}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
