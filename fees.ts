import { FeeBracket, MarketBenchmark } from '../types';

/**
 * Default Mo'taman app fee brackets exactly as specified in requirements.
 * Editable anytime by the App Owner from the Owner-Only panel.
 */
export const DEFAULT_FEE_BRACKETS: FeeBracket[] = [
  { id: 'f1', min: 100, max: 500, fee: 10, labelAr: '100 – 500 جنيه', labelEn: '100 – 500 EGP' },
  { id: 'f2', min: 500, max: 1000, fee: 50, labelAr: '500 – 1,000 جنيه', labelEn: '500 – 1,000 EGP' },
  { id: 'f3', min: 1000, max: 5000, fee: 100, labelAr: '1,000 – 5,000 جنيه', labelEn: '1,000 – 5,000 EGP' },
  { id: 'f4', min: 5000, max: 100000, fee: 250, labelAr: '5,000 – 100,000 جنيه', labelEn: '5,000 – 100,000 EGP' },
  { id: 'f5', min: 100000, max: 500000, fee: 500, labelAr: '100,000 – 500,000 جنيه', labelEn: '100,000 – 500,000 EGP' },
  { id: 'f6', min: 500000, max: 1000000, fee: 1000, labelAr: '500,000 – 1 مليون جنيه', labelEn: '500,000 – 1M EGP' },
  { id: 'f7', min: 1000000, max: 5000000, fee: 2500, labelAr: '1 مليون – 5 مليون جنيه', labelEn: '1M – 5M EGP' },
  { id: 'f8', min: 5000000, max: 10000000, fee: 500, labelAr: '5 مليون – 10 مليون جنيه', labelEn: '5M – 10M EGP' },
  { id: 'f9', min: 10000000, max: 50000000, fee: 5000, labelAr: '10 مليون – 50 مليون جنيه', labelEn: '10M – 50M EGP' },
  { id: 'f10', min: 50000000, max: 100000000, fee: 10000, labelAr: '50 مليون – 100 مليون جنيه', labelEn: '50M – 100M EGP' },
  { id: 'f10b', min: 100000000, max: 100000000, fee: 20000, labelAr: 'أكثر من 100 مليون جنيه', labelEn: 'More than 100 million EGP' },
  { id: 'f11', min: 100000000, max: 500000000, fee: 50000, labelAr: '100 مليون – 500 مليون جنيه', labelEn: '100M – 500M EGP' },
  { id: 'f12', min: 500000000, max: 1000000000, fee: 100000, labelAr: 'أكثر من 500 مليون – 1 مليار', labelEn: 'More than 500 million – 1 billion EGP' }
];

export function calculateAppFee(amount: number, brackets: FeeBracket[] = DEFAULT_FEE_BRACKETS): number {
  if (!amount || amount < 100) return 0;
  const sorted = [...brackets].sort((a, b) => a.min - b.min);
  for (const b of sorted) {
    const withinMax = b.max === null ? true : amount <= b.max;
    if (amount >= b.min && withinMax) {
      return b.fee;
    }
  }
  return sorted[sorted.length - 1]?.fee ?? 20000;
}

export function calculateFeeSplit(
  amount: number,
  dealType: 'merchant_to_merchant' | 'customer_to_merchant' | 'partnership' | 'bank_payment',
  brackets: FeeBracket[] = DEFAULT_FEE_BRACKETS
) {
  const totalFee = calculateAppFee(amount, brackets);
  if (dealType === 'customer_to_merchant') {
    const half = Math.round((totalFee / 2) * 100) / 100;
    return { totalFee, customerShare: half, merchantShare: totalFee - half };
  }
  return { totalFee, customerShare: 0, merchantShare: totalFee };
}

export const DEFAULT_MARKET_BENCHMARKS: MarketBenchmark[] = [
  { id: 'b1', tradeType: 'Cars', tradeTypeAr: 'سيارات', minExpectedPrice: 450000, typicalPrice: 1800000, maxExpectedPrice: 9000000, unitAr: 'سيارة', unitEn: 'car' },
  { id: 'b2', tradeType: 'Apartments', tradeTypeAr: 'شقق', minExpectedPrice: 900000, typicalPrice: 2800000, maxExpectedPrice: 15000000, unitAr: 'شقة', unitEn: 'apartment' },
  { id: 'b3', tradeType: 'Villas', tradeTypeAr: 'فيلات', minExpectedPrice: 5000000, typicalPrice: 14000000, maxExpectedPrice: 60000000, unitAr: 'فيلا', unitEn: 'villa' },
  { id: 'b4', tradeType: 'Land', tradeTypeAr: 'أراضي', minExpectedPrice: 1000000, typicalPrice: 4500000, maxExpectedPrice: 40000000, unitAr: 'قطعة أرض', unitEn: 'plot' },
  { id: 'b5', tradeType: 'Mobile Phones', tradeTypeAr: 'موبايلات', minExpectedPrice: 4500, typicalPrice: 18000, maxExpectedPrice: 90000, unitAr: 'جهاز', unitEn: 'device' },
  { id: 'b6', tradeType: 'Clothes', tradeTypeAr: 'ملابس جملة', minExpectedPrice: 15000, typicalPrice: 80000, maxExpectedPrice: 500000, unitAr: 'شحنة', unitEn: 'lot' },
  { id: 'b7', tradeType: 'Building Materials', tradeTypeAr: 'مواد بناء', minExpectedPrice: 30000, typicalPrice: 250000, maxExpectedPrice: 3000000, unitAr: 'طلبية', unitEn: 'order' },
  { id: 'b8', tradeType: 'Appliances', tradeTypeAr: 'أجهزة كهربائية', minExpectedPrice: 12000, typicalPrice: 45000, maxExpectedPrice: 250000, unitAr: 'جهاز', unitEn: 'unit' },
  { id: 'b9', tradeType: 'Food Wholesale', tradeTypeAr: 'مواد غذائية جملة', minExpectedPrice: 10000, typicalPrice: 95000, maxExpectedPrice: 1200000, unitAr: 'طن/شحنة', unitEn: 'shipment' }
];

export interface AnomalyCheckResult {
  isSuspicious: boolean;
  severity: 'none' | 'medium' | 'high';
  estimatedMarketValue: number;
  declaredFee: number;
  expectedFee: number;
  feeGap: number;
  reasonAr: string;
  reasonEn: string;
}

export function detectUnderReportedSale(
  tradeType: string,
  declaredAmount: number,
  benchmarks: MarketBenchmark[] = DEFAULT_MARKET_BENCHMARKS,
  brackets: FeeBracket[] = DEFAULT_FEE_BRACKETS
): AnomalyCheckResult {
  const norm = tradeType.toLowerCase();
  const match = benchmarks.find(
    (b) =>
      b.tradeType.toLowerCase() === norm ||
      b.tradeTypeAr === tradeType ||
      norm.includes(b.tradeType.toLowerCase()) ||
      tradeType.includes(b.tradeTypeAr)
  );

  const declaredFee = calculateAppFee(declaredAmount, brackets);

  if (!match || declaredAmount <= 0) {
    return {
      isSuspicious: false,
      severity: 'none',
      estimatedMarketValue: declaredAmount,
      declaredFee,
      expectedFee: declaredFee,
      feeGap: 0,
      reasonAr: '',
      reasonEn: ''
    };
  }

  if (declaredAmount < match.minExpectedPrice) {
    const ratio = declaredAmount / match.minExpectedPrice;
    const severity: 'medium' | 'high' = ratio < 0.5 ? 'high' : 'medium';
    const expectedFee = calculateAppFee(match.typicalPrice, brackets);
    const feeGap = Math.max(0, expectedFee - declaredFee);
    return {
      isSuspicious: true,
      severity,
      estimatedMarketValue: match.typicalPrice,
      declaredFee,
      expectedFee,
      feeGap,
      reasonAr: `القيمة المسجلة (${declaredAmount.toLocaleString()} ج) أقل بكثير من الحد الأدنى المتوقع لـ ${match.tradeTypeAr} (${match.minExpectedPrice.toLocaleString()} ج). يُشتبه في تقليل قيمة الصفقة.`,
      reasonEn: `Declared value (${declaredAmount.toLocaleString()} EGP) is far below the minimum market range for ${match.tradeType} (${match.minExpectedPrice.toLocaleString()} EGP). Possible under-reported sale.`
    };
  }

  return {
    isSuspicious: false,
    severity: 'none',
    estimatedMarketValue: declaredAmount,
    declaredFee,
    expectedFee: declaredFee,
    feeGap: 0,
    reasonAr: '',
    reasonEn: ''
  };
}
