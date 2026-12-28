import React from 'react';
import { Phone, MessageCircle, Smartphone } from 'lucide-react';
import { createMerchantHomeShortcut, makePhoneCall, openWhatsApp } from '../lib/contact';
import { useApp } from '../context/AppContext';

interface ContactButtonsProps {
  phone: string;
  name?: string;
  message?: string;
  merchantIdForShortcut?: string;
  compact?: boolean;
}

export const ContactButtons: React.FC<ContactButtonsProps> = ({
  phone,
  name = '',
  message = '',
  merchantIdForShortcut,
  compact = false
}) => {
  const { t, toast } = useApp();

  const handleShortcut = async () => {
    if (!merchantIdForShortcut) return;
    await createMerchantHomeShortcut(merchantIdForShortcut, name);
    toast(
      t(
        `تم إنشاء رابط اختصار لـ "${name}" على الشاشة الرئيسية ونسخه!`,
        `Home screen shortcut link created & copied for "${name}"!`
      ),
      'success'
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          openWhatsApp(phone, message);
        }}
        className={`motaman-btn-whatsapp ${compact ? 'px-2.5 py-1.5 text-[11px]' : ''}`}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>{t('واتساب', 'WhatsApp')}</span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          makePhoneCall(phone);
        }}
        className={`motaman-btn-call ${compact ? 'px-2.5 py-1.5 text-[11px]' : ''}`}
      >
        <Phone className="w-3.5 h-3.5" />
        <span>{t('اتصال', 'Call')}</span>
      </button>
      {merchantIdForShortcut && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleShortcut();
          }}
          className={`inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold hover:bg-indigo-100 active:scale-95 transition-all ${
            compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
          }`}
          title={t('إنشاء اختصار للتاجر على شاشة الهاتف', 'Add merchant shortcut to phone home screen')}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{t('اختصار', 'Shortcut')}</span>
        </button>
      )}
    </div>
  );
};
