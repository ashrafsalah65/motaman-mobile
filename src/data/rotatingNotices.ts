export interface RotatingNotice {
  id: number;
  ar: string;
  en: string;
}

const TOPICS_AR = [
  'احتفظ دائماً بفواتير الشراء الرسمية لحماية أرباحك وتقليل الضرائب.',
  'الفرق بين الربح والكاش هو سر استمرار تجارتك؛ راقب السيولة أسبوعياً.',
  'خصص لنفسك راتباً شهرياً ثابتاً ولا تسحب من الدرج حسب الحاجة اليومية.',
  'أعد استثمار الفائض لتكوين احتياطي طوارئ يكفي 3 إلى 6 أشهر من المصروفات.',
  'تأكد من حساب التكلفة الحقيقية للمنتج شاملة الشحن والتغليف والتخزين.',
  'اعرف نقطة التعادل اليومية والشهرية قبل اتخاذ قرارات التخفيض.',
  'ضع حداً أقصى للائتمان لكل عميل ولا تمنح بضاعة جديدة لمن تأخر في السداد.',
  'صفّ البضائع الراكدة بخصومات سريعة لتحويلها إلى سيولة تتحرك في السوق.',
  'اجعل فترة سدادك للموردين أطول من فترة تحصيلك من العملاء.',
  'راجع جدول الأقساط والدفعات المتأخرة كل صباح في شاشة اليوم.',
  'لا توقع شيكات آجلة تفوق قدرتك الحقيقية على السداد في موعدها.',
  'وضوح الأسعار أمام العملاء يبني الثقة ويرفع معدل المبيعات.',
  'استخدم المحادثة الداخلية في مؤتمن لتوثيق كل اتفاق تجاري.',
  'تحديث أرقام الهواتف الاحتياطية يضمن عدم انقطاع التواصل مع شركائك.',
  'قارن أسعار الفائدة البنكية قبل طرح خطة تقسيط لعملائك.',
  'الشفافية في قيمة الصفقات تحمي حسابك من الإنذار والإيقاف.',
  'احتفظ بنسخة احتياطية Excel من حساباتك ومخزونك كل أسبوع.',
  'تحليل أفضل تاجر تعاملت معه خلال 6 أشهر يعزز جودة سلسلة التوريد.',
  'خطط تكلفة النقل والتحميل مسبقاً لتجنب النزاعات المالية بعد التسليم.',
  'راجع أسعار الدولار والبنوك يومياً قبل تسعير البضائع المستوردة.'
];

const TOPICS_EN = [
  'Always keep official purchase invoices to protect profits and lower annual tax.',
  'Understanding the gap between profit and cash keeps your business alive.',
  'Set yourself a fixed monthly salary instead of drawing daily cash from the till.',
  'Reinvest surplus profits to build a 3–6 month emergency expense reserve.',
  'Calculate true product cost including shipping, packaging, and storage.',
  'Know your daily and monthly break-even point before offering discounts.',
  'Set strict credit limits and stop supplying customers with overdue balances.',
  'Clear slow-moving stock with quick discounts to unlock frozen cash.',
  'Keep supplier credit terms longer than the credit period you give customers.',
  'Check overdue and upcoming payments every morning in the Today screen.',
  'Avoid signing post-dated cheques beyond your verified cash capacity.',
  'Clear displayed pricing builds lasting trust and boosts conversions.',
  'Use Mo’taman in-app chat to keep documented records of every agreement.',
  'Keep backup phone numbers updated so partners can always reach you.',
  'Compare bank interest rates before finalizing customer installment plans.',
  'Accurate deal reporting keeps your merchant account active and trusted.',
  'Export weekly Excel backups of your ledger, merchants, and inventory.',
  'Review your top-performing merchant over 6 months to strengthen supply chains.',
  'Agree on transport and loading costs upfront to avoid settlement disputes.',
  'Check daily USD and bank rates before pricing imported goods.'
];

const PREFIXES_AR = [
  'نصيحة مؤتمن الذهبية',
  'تذكير ذكي للأعمال',
  'إضاءة مالية سريعة',
  'رسالة نجاح للتاجر',
  'توجيه إدارة التجارة'
];

const PREFIXES_EN = [
  'Mo’taman Golden Tip',
  'Smart Business Reminder',
  'Quick Finance Insight',
  'Merchant Success Note',
  'Trade Management Guide'
];

export const ROTATING_100_NOTICES: RotatingNotice[] = Array.from({ length: 100 }, (_, i) => {
  const t = i % TOPICS_AR.length;
  const p = Math.floor(i / TOPICS_AR.length) % PREFIXES_AR.length;
  return {
    id: i + 1,
    ar: `${PREFIXES_AR[p]} (#${i + 1}): ${TOPICS_AR[t]}`,
    en: `${PREFIXES_EN[p]} (#${i + 1}): ${TOPICS_EN[t]}`
  };
});

export const FRIENDLY_48H_MESSAGES: RotatingNotice[] = [
  {
    id: 1,
    ar: 'أهلاً بك يا شريك النجاح في مؤتمن! شكراً لثقتك واستخدامك التطبيق لإدارة تجارتك بأمان.',
    en: 'Welcome, valued partner! Thank you for trusting Mo’taman to manage your business securely.'
  },
  {
    id: 2,
    ar: 'تحية طيبة من أسرة مؤتمن! نتمنى لك أسبوعاً مليئاً بالصفقات الموفقة والأرباح المباركة.',
    en: 'Warm greetings from the Mo’taman team! Wishing you a week full of profitable and smooth deals.'
  },
  {
    id: 3,
    ar: 'شكراً لاستخدامك تطبيق مؤتمن! وجودك معنا يبني شبكة تجارية موثوقة بين التجار والعملاء.',
    en: 'Thank you for using Mo’taman! Your partnership strengthens our trusted merchant-customer network.'
  },
  {
    id: 4,
    ar: 'يسعدنا مرافقتك في رحلة نجاحك التجاري — مؤتمن دائماً معك في تنظيم حساباتك ومخزونك.',
    en: 'We are glad to accompany your business journey — Mo’taman keeps your accounts and stock organized.'
  }
];
