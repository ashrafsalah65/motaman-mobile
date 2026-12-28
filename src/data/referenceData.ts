import { BankEntry, FxRate, MarketItem } from '../types';

export const DEFAULT_BANKS: BankEntry[] = [
  { id: 'bnk1', nameAr: 'البنك الأهلي المصري', nameEn: 'National Bank of Egypt (NBE)', type: 'national', hotline: '19623', avgLoanRate: 24.5, avgDepositRate: 21.5, headquarters: 'Corniche El Nil, Cairo' },
  { id: 'bnk2', nameAr: 'بنك مصر', nameEn: 'Banque Misr', type: 'national', hotline: '19888', avgLoanRate: 24.25, avgDepositRate: 21.25, headquarters: 'Mohamed Farid St, Cairo' },
  { id: 'bnk3', nameAr: 'بنك القاهرة', nameEn: 'Banque du Caire', type: 'national', hotline: '16990', avgLoanRate: 25.0, avgDepositRate: 21.0, headquarters: 'New Cairo' },
  { id: 'bnk4', nameAr: 'بنك الإسكندرية', nameEn: 'Bank of Alexandria', type: 'national', hotline: '19033', avgLoanRate: 25.25, avgDepositRate: 20.5, headquarters: 'Kasr El Nil, Cairo' },
  { id: 'bnk5', nameAr: 'بنك ناصر الاجتماعي', nameEn: 'Nasser Social Bank', type: 'national', hotline: '16868', avgLoanRate: 18.5, avgDepositRate: 20.0, headquarters: 'Kasr El Nil, Cairo' },
  { id: 'bnk6', nameAr: 'البنك التجاري الدولي (CIB)', nameEn: 'CIB Egypt', type: 'private', hotline: '19666', avgLoanRate: 26.0, avgDepositRate: 20.75, headquarters: 'Smart Village, Giza' },
  { id: 'bnk7', nameAr: 'بنك قطر الوطني (QNB)', nameEn: 'QNB Egypt', type: 'private', hotline: '19700', avgLoanRate: 25.75, avgDepositRate: 20.5, headquarters: 'Dar El Salam, Cairo' },
  { id: 'bnk8', nameAr: 'بنك أبوظبي الأول مصر (FABMISR)', nameEn: 'FABMISR', type: 'private', hotline: '16555', avgLoanRate: 26.25, avgDepositRate: 20.0, headquarters: 'Fifth Settlement, Cairo' },
  { id: 'bnk9', nameAr: 'بنك HSBC مصر', nameEn: 'HSBC Egypt', type: 'private', hotline: '19007', avgLoanRate: 26.5, avgDepositRate: 19.75, headquarters: 'Corniche El Nil, Cairo' },
  { id: 'bnk10', nameAr: 'بنك الإمارات دبي الوطني', nameEn: 'Emirates NBD Egypt', type: 'private', hotline: '16664', avgLoanRate: 26.0, avgDepositRate: 20.25, headquarters: 'New Cairo' }
];

export const DEFAULT_FX_RATES: FxRate[] = [
  { code: 'USD', nameAr: 'الدولار الأمريكي', nameEn: 'US Dollar', buy: 50.45, sell: 50.58, change: 0.12 },
  { code: 'EUR', nameAr: 'اليورو الأوروبي', nameEn: 'Euro', buy: 53.20, sell: 53.45, change: -0.08 },
  { code: 'GBP', nameAr: 'الجنيه الإسترليني', nameEn: 'British Pound', buy: 63.80, sell: 64.15, change: 0.21 },
  { code: 'SAR', nameAr: 'الريال السعودي', nameEn: 'Saudi Riyal', buy: 13.43, sell: 13.48, change: 0.03 },
  { code: 'AED', nameAr: 'الدرهم الإماراتي', nameEn: 'UAE Dirham', buy: 13.73, sell: 13.77, change: 0.02 },
  { code: 'KWD', nameAr: 'الدينار الكويتي', nameEn: 'Kuwaiti Dinar', buy: 163.40, sell: 164.10, change: 0.45 }
];

export const STOCK_AND_MONEY_MARKET = [
  { symbol: 'EGX30', nameAr: 'المؤشر الرئيسي للبورصة المصرية', nameEn: 'EGX 30 Main Index', value: '31,420.5', change: '+1.24%', linkedTradeAr: 'الأسهم الكبرى والبنوك والعقارات', linkedTradeEn: 'Blue chips, banks & real estate' },
  { symbol: 'EGX70', nameAr: 'مؤشر الشركات الصغيرة والمتوسطة', nameEn: 'EGX 70 EWI', value: '8,155.2', change: '+0.82%', linkedTradeAr: 'التجارة المتوسطة والصناعات الخفيفة', linkedTradeEn: 'SME trade & light industry' },
  { symbol: 'GOLD21', nameAr: 'سعر جرام الذهب عيار 21 (تقديري)', nameEn: 'Gold 21K / gram (est.)', value: '3,840 EGP', change: '+0.65%', linkedTradeAr: 'تحوط التجار والمدخرات', linkedTradeEn: 'Merchant hedge & savings' },
  { symbol: 'MMF-NBE', nameAr: 'صندوق السوق النقدي (الأهلي الرابع)', nameEn: 'NBE Money Market Fund IV', value: '22.4% / yr', change: '+0.06%', linkedTradeAr: 'إدارة السيولة الفائضة اليومية', linkedTradeEn: 'Daily idle cash liquidity' },
  { symbol: 'MMF-BM', nameAr: 'صندوق يوم بيوم (بنك مصر)', nameEn: 'Banque Misr Daily Liquidity Fund', value: '22.1% / yr', change: '+0.05%', linkedTradeAr: 'عائد يومي بدون غرامة استرداد', linkedTradeEn: 'Daily yield without exit fee' },
  { symbol: 'COM-STL', nameAr: 'حديد التسليح (متوسط الطن)', nameEn: 'Steel Rebar (avg/ton)', value: '39,500 EGP', change: '-0.40%', linkedTradeAr: 'مواد البناء والعقارات', linkedTradeEn: 'Building materials & real estate' }
];

export const DEFAULT_ADDITIONAL_MARKETS: MarketItem[] = [
  { id: 'mk1', nameAr: 'سوق العبور', nameEn: 'Souk El Obour', governorate: 'Qalyubia / East Cairo', specialtyAr: 'خضار وفاكهة وأسماك جملة', specialtyEn: 'Wholesale vegetables, fruits & fish', address: 'Obour City, Cairo-Ismailia Desert Rd', phone: '0244771001' },
  { id: 'mk2', nameAr: 'سوق 6 أكتوبر', nameEn: '6th of October Market', governorate: 'Giza / West Cairo', specialtyAr: 'جملة مواد غذائية وخضروات', specialtyEn: 'Wholesale food & produce', address: 'El Wahat Road, 6th of October City', phone: '0238331520' },
  { id: 'mk3', nameAr: 'سوق بني سويف', nameEn: 'Beni Suef Market', governorate: 'Beni Suef', specialtyAr: 'حاصلات زراعية ومواد غذائية', specialtyEn: 'Agricultural crops & groceries', address: 'Central Market Square, Beni Suef', phone: '0822311440' },
  { id: 'mk4', nameAr: 'سوق المنيا', nameEn: 'Minya Market', governorate: 'Minya', specialtyAr: 'حبوب وتجارة جملة للصعيد', specialtyEn: 'Grains & Upper Egypt wholesale', address: 'Al-Kornish & Wholesale District, Minya', phone: '0862362115' },
  { id: 'mk5', nameAr: 'سوق بورسعيد (التجاري الحر)', nameEn: 'Port Said Market', governorate: 'Port Said', specialtyAr: 'ملابس ومستوردات ومنطقة حرة', specialtyEn: 'Clothes, imports & free-zone goods', address: 'El Gomhoreya St, Port Said', phone: '0663224890' }
];

export const BUS_COMPANIES = [
  { nameAr: 'شركة القاهرة للنقل (Cairo Bus)', nameEn: 'Cairo Bus Company', routeAr: 'القاهرة الكبرى – الدلتا – الصعيد', routeEn: 'Greater Cairo – Delta – Upper Egypt', locationAr: 'موقف عبدالمنعم رياض وموقف عبود', locationEn: 'Abdel Moneim Riad & Abboud Stations', howToGetAr: 'مترو السادات أو مترو المظلات', howToGetEn: 'Sadat or El-Mazallat Metro', phone: '0225750112' },
  { nameAr: 'شركة شرق الدلتا للنقل والسياحة', nameEn: 'East Delta Travel', routeAr: 'سيناء – شرم الشيخ – السويس – الإسماعيلية – بورسعيد', routeEn: 'Sinai – Sharm El Sheikh – Suez – Ismailia – Port Said', locationAr: 'محطة الترجمان وألماظة', locationEn: 'Torgoman & Almaza Terminals', howToGetAr: 'مترو رمسيس ثم سير 5 دقائق للترجمان أو طريق السويس لألماظة', howToGetEn: 'Ramses Metro + 5 min walk or Suez Rd to Almaza', phone: '19881' },
  { nameAr: 'شركة غرب ووسط الدلتا للنقل', nameEn: 'West & Mid Delta Bus', routeAr: 'الإسكندرية – مطروح – طنطا – المنصورة – دمنهور', routeEn: 'Alexandria – Matrouh – Tanta – Mansoura – Damanhour', locationAr: 'ميدان رمسيس (التجارة) وموقف عبدالمنعم رياض', locationEn: 'Ramses (El-Torgoman) & Abdel Moneim Riad', howToGetAr: 'مترو الشهداء أو السادات', howToGetEn: 'El-Shohadaa or Sadat Metro', phone: '19655' },
  { nameAr: 'سوبر جيت (Super Jet)', nameEn: 'Super Jet', routeAr: 'الإسكندرية – الغردقة – شرم الشيخ – الأقصر – أسوان', routeEn: 'Alexandria – Hurghada – Sharm – Luxor – Aswan', locationAr: 'ألماظة – عدلي منصور – عبد المنعم رياض', locationEn: 'Almaza – Adly Mansour – Abdel Moneim Riad', howToGetAr: 'الخط الثالث للمترو لمحطة عدلي منصور', howToGetEn: 'Metro Line 3 to Adly Mansour', phone: '16907' },
  { nameAr: 'شركة العاصمة للنقل (Capital)', nameEn: 'Capital Transport', routeAr: 'العاصمة الإدارية – التجمع – القاهرة الجديدة', routeEn: 'New Capital – Fifth Settlement – New Cairo', locationAr: 'محطة عدلي منصور ومحور المشير', locationEn: 'Adly Mansour Hub & El-Mosheer Axis', howToGetAr: 'القطار الكهربائي LRT أو الخط الثالث للمترو', howToGetEn: 'LRT Light Rail or Metro Line 3', phone: '19412' },
  { nameAr: 'نقل جنوب القاهرة (وجه قبلي)', nameEn: 'South Cairo / Upper Egypt Bus', routeAr: 'بني سويف – المنيا – أسيوط – سوهاج – قنا – أسوان', routeEn: 'Beni Suef – Minya – Assiut – Sohag – Qena – Aswan', locationAr: 'موقف المنيب وموقف الجيزة والترجمان', locationEn: 'El-Moneib, Giza & Torgoman Stations', howToGetAr: 'مترو المنيب (الخط الثاني)', howToGetEn: 'El-Moneib Metro (Line 2)', phone: '0235852410' }
];

export const AIRLINES_AND_FLIGHTS = [
  { nameAr: 'مصر للطيران (EgyptAir)', nameEn: 'EgyptAir', typeAr: 'طيران وطني ودولي وداخلي', typeEn: 'National / Int’l / Domestic', routesAr: 'القاهرة ↔ شرم الشيخ، أسوان، الأقصر، الغردقة، الوادي الجديد، ودولياً', routesEn: 'Cairo ↔ Sharm, Aswan, Luxor, Hurghada, New Valley & Global', phone: '1717' },
  { nameAr: 'طيران الإمارات (Emirates)', nameEn: 'Emirates Airlines', typeAr: 'طيران دولي', typeEn: 'International', routesAr: 'القاهرة ↔ دبي وكافة وجهات العالم', routesEn: 'Cairo ↔ Dubai & worldwide', phone: '16244' },
  { nameAr: 'الخطوط السعودية (Saudia)', nameEn: 'Saudi Arabian Airlines', typeAr: 'طيران دولي', typeEn: 'International', routesAr: 'القاهرة / برج العرب ↔ جدة – الرياض – المدينة – الدمام', routesEn: 'Cairo / Borg El Arab ↔ Jeddah – Riyadh – Madinah – Dammam', phone: '19898' },
  { nameAr: 'رحلات شارتر (Charter Flights)', nameEn: 'Charter Flights', typeAr: 'رحلات سياحية موسمية', typeEn: 'Seasonal Charter', routesAr: 'برج العرب / القاهرة ↔ شرم الشيخ – الغردقة – مرسى علم – أوروبا', routesEn: 'Borg El Arab / Cairo ↔ Sharm – Hurghada – Marsa Alam – Europe', phone: '19044' },
  { nameAr: 'الطيران الداخلي من برج العرب', nameEn: 'Borg El Arab Domestic', typeAr: 'داخلي', typeEn: 'Domestic', routesAr: 'برج العرب ↔ شرم الشيخ – أسوان – الوادي الجديد – الغردقة', routesEn: 'Borg El Arab ↔ Sharm – Aswan – New Valley – Hurghada', phone: '034621000' }
];

export const TRAIN_TIMETABLES = [
  { lineAr: 'وجه بحري (القاهرة – الإسكندرية)', lineEn: 'Lower Egypt (Cairo – Alexandria)', trainNo: '901 / 915 / 2025 (Talgo)', depart: '06:00 • 08:00 • 14:00 • 19:00', duration: '2h 15m – 2h 45m', stationAr: 'محطة مصر – رمسيس' },
  { lineAr: 'وجه بحري (القاهرة – المنصورة / طنطا)', lineEn: 'Lower Egypt (Cairo – Mansoura / Tanta)', trainNo: '941 / 969', depart: '05:25 • 09:10 • 15:30 • 19:20', duration: '2h 10m', stationAr: 'محطة مصر – رمسيس' },
  { lineAr: 'وجه بحري (القاهرة – بورسعيد / الإسماعيلية)', lineEn: 'Canal (Cairo – Port Said / Ismailia)', trainNo: '951 / 955', depart: '06:15 • 12:00 • 16:45', duration: '3h 30m', stationAr: 'محطة مصر – رمسيس' },
  { lineAr: 'وجه قبلي (القاهرة – بني سويف / المنيا)', lineEn: 'Upper Egypt (Cairo – Beni Suef / Minya)', trainNo: '978 / 980 VIP', depart: '06:30 • 08:15 • 13:00 • 20:00', duration: '1h 45m – 3h 15m', stationAr: 'محطة مصر / بشتيل الجديدة' },
  { lineAr: 'وجه قبلي (القاهرة – أسيوط / سوهاج)', lineEn: 'Upper Egypt (Cairo – Assiut / Sohag)', trainNo: '982 / 2006 VIP', depart: '07:00 • 12:00 • 20:30 • 23:30', duration: '5h 00m – 6h 30m', stationAr: 'محطة بشتيل / رمسيس' },
  { lineAr: 'وجه قبلي (القاهرة – الأقصر / أسوان)', lineEn: 'Upper Egypt (Cairo – Luxor / Aswan)', trainNo: '2008 / 988 / Sleeper 86', depart: '08:00 • 19:00 • 19:45 • 22:00', duration: '9h 30m – 12h 30m', stationAr: 'محطة بشتيل / رمسيس' }
];

export const EMERGENCY_NUMBERS = [
  { nameAr: 'شرطة النجدة', nameEn: 'Emergency Police', number: '122', category: 'security' },
  { nameAr: 'الإسعاف', nameEn: 'Ambulance', number: '123', category: 'medical' },
  { nameAr: 'الحماية المدنية (المطافئ)', nameEn: 'Civil Defense / Fire', number: '180', category: 'fire' },
  { nameAr: 'طوارئ الكهرباء', nameEn: 'Electricity Emergency', number: '121', category: 'utilities' },
  { nameAr: 'طوارئ الغاز الطبيعي', nameEn: 'Natural Gas Emergency', number: '129', category: 'utilities' },
  { nameAr: 'طوارئ المياه والصرف الصحي', nameEn: 'Water Emergency', number: '125', category: 'utilities' },
  { nameAr: 'شرطة المرور', nameEn: 'Traffic Police', number: '128', category: 'security' },
  { nameAr: 'شرطة السياحة والآثار', nameEn: 'Tourist Police', number: '126', category: 'security' },
  { nameAr: 'حماية المستهلك', nameEn: 'Consumer Protection', number: '19588', category: 'trade' },
  { nameAr: 'شكاوى البنك المركزي والبنوك', nameEn: 'Central Bank Complaints', number: '16777', category: 'trade' },
  { nameAr: 'سكك حديد مصر', nameEn: 'Egypt Railways Hotline', number: '15047', category: 'transport' },
  { nameAr: 'خدمة عملاء مطار القاهرة', nameEn: 'Cairo Airport Customer Service', number: '19044', category: 'transport' },
  { nameAr: 'المساعدة على الطرق السريعة', nameEn: 'Highway Rescue', number: '01221110000', category: 'transport' },
  { nameAr: 'مصلحة الضرائب المصرية', nameEn: 'Egyptian Tax Authority', number: '16395', category: 'trade' },
  { nameAr: 'خط النجدة للطفل', nameEn: 'Child Helpline', number: '16000', category: 'medical' }
];

export const TRADE_TYPES = [
  { id: 'Apartments', ar: 'شقق وعقارات', en: 'Apartments' },
  { id: 'Villas', ar: 'فيلات', en: 'Villas' },
  { id: 'Land', ar: 'أراضي', en: 'Land' },
  { id: 'Cars', ar: 'سيارات', en: 'Cars' },
  { id: 'Mobile Phones', ar: 'موبايلات', en: 'Mobile Phones' },
  { id: 'Clothes', ar: 'ملابس جملة', en: 'Clothes' },
  { id: 'Food Wholesale', ar: 'مواد غذائية جملة', en: 'Food Wholesale' },
  { id: 'Building Materials', ar: 'مواد بناء', en: 'Building Materials' },
  { id: 'Appliances', ar: 'أجهزة كهربائية', en: 'Appliances' },
  { id: 'Furniture', ar: 'أثاث ومفروشات', en: 'Furniture' },
  { id: 'Electronics', ar: 'إلكترونيات', en: 'Electronics' },
  { id: 'Import / Export', ar: 'استيراد وتصدير', en: 'Import / Export' }
];

export const BUSINESS_GUIDANCE_SECTIONS = [
  {
    id: 'cash',
    titleAr: 'الممارسات الجيدة وإدارة السيولة',
    titleEn: 'Good Practice and Cash Management',
    points: [
      {
        ar: 'احتفظ دائماً بفواتير الشراء الرسمية لكل بضاعة تدخل المحل، واعرض الأسعار بوضوح، وتجنب توقيع شيكات آجلة تفوق قدرتك الحقيقية على السداد.',
        en: 'Always keep official purchase invoices for all goods entering the shop, display prices clearly, and avoid signing post-dated cheques beyond your real ability to pay.'
      },
      {
        ar: 'أدر النقد والأرباح بوعي، وافهم جيداً الفرق بين الربح الدفتري والنقد الفعلي (الكاش) في الخزينة.',
        en: 'Manage cash and profits, and understand the difference between profit and cash.'
      },
      {
        ar: 'حدد لنفسك راتباً شهرياً ثابتاً: لا تسحب من درج المحل أو حساب الشركة حسب احتياجاتك اليومية؛ اجعل راتبك العادل مصروفاً ثابتاً.',
        en: 'Set yourself a fixed salary: do not take money from the shop till or company account according to your daily needs. Treat a fair monthly salary as a fixed business expense.'
      },
      {
        ar: 'أعد استثمار الأرباح: ما يتبقى بعد المصروفات وراتبك هو ملك للنشاط لتنمية رأس المال أو بناء احتياطي طوارئ يغطي 3 إلى 6 أشهر من المصروفات.',
        en: 'Reinvest profits: what remains after expenses and your salary belongs to the business, to grow capital or build an emergency reserve covering 3 to 6 months of expenses.'
      },
      {
        ar: 'فرّق بين هامش الربح الإجمالي والصافي: الإجمالي = سعر البيع ناقص تكلفة شراء البضاعة فقط، أما الصافي فهو ما يبقى فعلياً بعد الإيجار والرواتب والكهرباء والضرائب والإعلانات والتوالف.',
        en: 'Know the difference between gross and net profit margin. Gross profit is selling price minus cost of goods only. Net profit is what stays after rent, salaries, electricity, taxes, advertising, and spoilage.'
      }
    ]
  },
  {
    id: 'pricing',
    titleAr: 'التسعير ونقطة التعادل',
    titleEn: 'Pricing and Break-Even Point',
    points: [
      {
        ar: 'احسب التكلفة الحقيقية للمنتج: لا تكتفِ بسعر الشراء، بل أضف نصيب القطعة من الشحن والتغليف والتخزين وعمولات الدفع ومنصات التوصيل.',
        en: 'Calculate the true product cost: include not only purchase price but also shipping, packaging, storage, and payment or delivery platform commissions.'
      },
      {
        ar: 'اعرف نقطة التعادل: حجم المبيعات الذي تتساوى عنده الإيرادات مع المصروفات بلا ربح أو خسارة؛ معرفتها يومياً أو شهرياً تحدد لك الحد الأدنى قبل بدء تحقيق الربح.',
        en: 'Know your break-even point: the sales volume at which revenue equals expenses, with no profit or loss. Knowing it daily or monthly shows the minimum before earning profit.'
      }
    ]
  },
  {
    id: 'debt',
    titleAr: 'إدارة الديون والمخزون',
    titleEn: 'Debt and Inventory Management',
    points: [
      {
        ar: 'البيع الآجل يرفع المبيعات لكنه يستنزف السيولة: ضع حداً أقصى للائتمان لكل عميل ومواعيد تحصيل صارمة، ولا تمنح بضاعة جديدة لعميل متأخر في السداد.',
        en: 'Credit sales raise sales but drain liquidity. Set a maximum credit limit per customer and strict collection dates, and do not give new goods to a late-paying customer.'
      },
      {
        ar: 'معدل دوران المخزون: البضائع المخزنة طويلاً أموال مجمدة تفقد قيمتها بمرور الوقت أو التضخم. صفّ البضاعة الراكدة بخصومات سريعة واشترِ الأصناف سريعة الدوران.',
        en: 'Inventory turnover: goods stored too long are frozen money losing value over time or inflation. Clear slow-moving stock with quick discounts and buy fast-moving goods.'
      },
      {
        ar: 'وازن مدفوعات الموردين: اجعل فترة الائتمان التي تحصل عليها من الموردين أطول من الفترة التي تمنحها للعملاء حتى تُمَوَّل تجارتك من مال الموردين لا من جيبك.',
        en: 'Balance supplier payments: make the credit period from suppliers longer than the one you give customers so your trade is financed by suppliers rather than your pocket.'
      },
      {
        ar: 'الاحتفاظ بالسجلات: احتفظ بجميع فواتير الشراء والمصروفات الرسمية المعتمدة لأنها تُخصم من أرباحك وتقلل الضريبة السنوية.',
        en: 'Keep records: retain all official purchase and expense invoices, because they are deducted from your profits and reduce your annual tax.'
      }
    ]
  }
];
