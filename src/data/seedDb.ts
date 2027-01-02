import { AppDatabase } from '../types';
import { DEFAULT_FEE_BRACKETS, DEFAULT_MARKET_BENCHMARKS } from '../lib/fees';
import { DEFAULT_ADDITIONAL_MARKETS, DEFAULT_BANKS, DEFAULT_FX_RATES } from './referenceData';

/**
 * Clean production database — ZERO fake merchants, ZERO fake customers,
 * ZERO fake deals, ZERO fake downloads.
 * Keeps only the Owner account and static Egyptian reference directories
 * (banks, markets, FX rates, fee brackets, market benchmarks).
 */
export function createSeedDatabase(): AppDatabase {
  const now = new Date().toISOString();

  return {
    users: [
      {
        id: 'owner-1',
        name: 'Ashraf Salah',
        password: 'admin',
        role: 'owner',
        securityQuestion: 'motaman',
        photo: './assets/merchant.jpg',
        primaryPhone: '01273511115',
        secondaryPhone: '01117372333',
        landline: '',
        address: 'Cairo, Egypt',
        zone: 'East Cairo',
        createdAt: now
      }
    ],
    merchants: [],
    customerDeals: [],
    inventory: [],
    transactions: [],
    feeBrackets: DEFAULT_FEE_BRACKETS,
    benchmarks: DEFAULT_MARKET_BENCHMARKS,
    messages: [],
    tasks: [],
    goodsSources: [
      { id: 'gs1', name: 'مصانع المحلة الكبرى للغزل والنسيج', region: 'Lower Egypt', governorate: 'Gharbia', specialty: 'ملابس ومفروشات قطنية', address: 'المنطقة الصناعية - المحلة الكبرى', phone: '0402221100' },
      { id: 'gs2', name: 'سوق دمياط للأثاث', region: 'Lower Egypt', governorate: 'Damietta', specialty: 'أثاث منزلي وفندقي', address: 'مدينة دمياط للأثاث', phone: '0572340099' },
      { id: 'gs3', name: 'مجمع الحاصلات الزراعية بالمنيا وأسيوط', region: 'Upper Egypt', governorate: 'Minya / Assiut', specialty: 'بقوليات وحبوب وتوابل', address: 'طريق الصعيد الزراعي', phone: '0862345566' },
      { id: 'gs4', name: 'سوق دراجون مارت - دبي', region: 'Abroad', governorate: 'UAE / Dubai', specialty: 'إلكترونيات وملابس ومستلزمات متاجر', address: 'International City, Dubai', phone: '+97143909999' },
      { id: 'gs5', name: 'مدينة ييوو التجارية (Yiwu)', region: 'Abroad', governorate: 'China', specialty: 'استيراد جملة شامل', address: 'Yiwu, Zhejiang, China', phone: '+8657985123456' }
    ],
    branches: [],
    transportPlans: [],
    banks: DEFAULT_BANKS,
    fxRates: DEFAULT_FX_RATES,
    fxLastUpdatedAt: undefined,
    customTradeTypes: [],
    additionalMarkets: DEFAULT_ADDITIONAL_MARKETS,
    inquiries: [],
    promotions: [],
    alerts: [],
    monthlyExpenses: {
      salesRevenue: 0,
      costOfGoods: 0,
      rent: 0,
      salaries: 0,
      ownerSalary: 0,
      electricity: 0,
      taxes: 0,
      advertising: 0,
      spoilage: 0,
      shippingPackaging: 0,
      storageCommissions: 0
    },
    officialDownloads: 0,
    ownerBankAccounts: ['01273511115', '01117372333'],
    avgBankInterestRate: 25.0,
    lastWelcomeBroadcastAt: now,
    rotatingNoticeIndex: 0
  };
}
