export type Language = 'ar' | 'en';

export type UserRole = 'owner' | 'large_merchant' | 'small_merchant' | 'customer';

export type CairoZone = 'Central Cairo' | 'South Cairo' | 'East Cairo' | 'West Cairo';

export type RouteId =
  | 'home'
  | 'today'
  | 'merchants'
  | 'distinguished'
  | 'inventory'
  | 'transactions'
  | 'statement'
  | 'customers'
  | 'chat'
  | 'tasks'
  | 'sources'
  | 'preferences'
  | 'search'
  | 'trade_types'
  | 'fees_policy'
  | 'branches'
  | 'transport_plan'
  | 'services'
  | 'markets'
  | 'travel'
  | 'emergency'
  | 'guidance'
  | 'inquiries'
  | 'promotions'
  | 'owner'
  | 'fraud_detector'
  | 'excel_hub'
  | 'alerts'
  | 'terms';

export interface UserAccount {
  id: string;
  name: string;
  password: string;
  role: UserRole;
  securityQuestion: string;
  photo?: string;
  primaryPhone: string;
  secondaryPhone?: string;
  landline?: string;
  address?: string;
  zone?: CairoZone;
  createdAt: string;
  isBlocked?: boolean;
  blockReason?: string;
  merchantId?: string;
}

export interface Merchant {
  id: string;
  name: string;
  tradeName: string;
  tradeType: string;
  address: string;
  zone: CairoZone;
  primaryPhone: string;
  backupPhone: string;
  landline?: string;
  notes?: string;
  photo?: string;
  isDistinguished: boolean;
  isFavorite?: boolean;
  favoriteRating?: number; // 1-5 over last 6 months
  isBlocked?: boolean;
  blockReason?: string;
  unpaidFeeAmount?: number;
  lastDealDate?: string;
  createdAt: string;
  updatedAt: string;
  backupPhoneUpdatedAt?: string;
  ownerUserId?: string;
  balanceOwedToYou: number; // لك عند التاجر
  balanceYouOwe: number; // عليك للتاجر
  nextDueDate?: string;
}

export interface CustomerDeal {
  id: string;
  customerName: string;
  customerPhone: string;
  buyerNature: string; // Individual / Company / Investor
  merchantId: string;
  merchantName: string;
  tradeType: string;
  itemDescription: string;
  agreedPrice: number;
  downPayment: number;
  installmentMonths: number;
  merchantInterestRate: number; // % annual
  bankInterestRate: number; // % annual comparison
  monthlyInstallment: number;
  appFeeTotal: number;
  customerFeeShare: number;
  merchantFeeShare: number;
  nextDueDate: string;
  status: 'active' | 'completed' | 'late';
  notes?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  itemType: string;
  quantity: number;
  unitPrice: number;
  supplierMerchantId?: string;
  supplierMerchantName: string;
  paymentMethod: 'cash' | 'weekly' | 'monthly' | 'installment' | 'bank';
  originalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: 'paid' | 'partial' | 'late';
  ownerId: string;
  createdAt: string;
}

export interface CustomTradeType {
  id: string;
  ar: string;
  en: string;
  createdBy: string;
  createdAt: string;
}

export interface FinancialTransaction {
  id: string;
  dealType: 'merchant_to_merchant' | 'customer_to_merchant' | 'partnership' | 'bank_payment';
  title: string;
  tradeType: string;
  merchantId: string;
  merchantName: string;
  buyerMerchantId?: string;
  buyerMerchantName?: string;
  counterpartyName: string;
  counterpartyPhone: string;
  ownerId: string;
  direction: 'owed_to_you' | 'you_owe';
  declaredAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  paymentMethod: 'cash' | 'instapay' | 'bank' | 'installment' | 'check';
  paymentTerm?: 'cash' | 'installment';
  installmentMonths?: number;
  appFee: number;
  customerFeeShare: number;
  merchantFeeShare: number;
  feeStatus: 'paid' | 'unpaid' | 'pending_verification';
  feeAgreed?: boolean;
  contactUnlocked?: boolean;
  feePaidRef?: string;
  feeSubmittedAt?: string;
  isUnderReported?: boolean;
  estimatedMarketValue?: number;
  expectedFee?: number;
  fraudNote?: string;
  status: 'active' | 'completed' | 'overdue' | 'flagged';
  createdAt: string;
  notes?: string;
  photo?: string;
}

export interface FeeBracket {
  id: string;
  min: number;
  max: number | null; // null means no upper cap
  fee: number;
  labelAr: string;
  labelEn: string;
}

export interface MarketBenchmark {
  id: string;
  tradeType: string;
  tradeTypeAr: string;
  minExpectedPrice: number;
  typicalPrice: number;
  maxExpectedPrice: number;
  unitAr: string;
  unitEn: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  participants: string[]; // user/merchant ids
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  type: 'text' | 'image' | 'file' | 'voice' | 'article';
  attachmentName?: string;
  attachmentDataUrl?: string;
  durationSec?: number;
  createdAt: string;
}

export interface AppTask {
  id: string;
  title: string;
  category: 'sales' | 'returns' | 'accounts' | 'new_addition' | 'export' | 'import';
  relatedMerchant?: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
  ownerId: string;
  notes?: string;
}

export interface GoodsSource {
  id: string;
  name: string;
  region: 'Lower Egypt' | 'Upper Egypt' | 'Abroad';
  governorate: string;
  specialty: string;
  address: string;
  phone: string;
  notes?: string;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  expectedCapital: number;
  productNature: string;
  deliveryMonthlySalary: number;
  phone: string;
  whatsapp: string;
  status: 'planning' | 'active';
  createdAt: string;
}

export interface TransportPlan {
  id: string;
  dealTitle: string;
  merchantName: string;
  goodsValue: number;
  transportCost: number;
  loadingCost: number;
  payer: 'buying_merchant' | 'large_merchant';
  vehicleOwner: 'large_merchant' | 'buying_merchant';
  finalSettledAmount: number;
  distanceKm: number;
  notes?: string;
  createdAt: string;
}

export interface BankEntry {
  id: string;
  nameEn: string;
  nameAr: string;
  type: 'national' | 'private';
  hotline: string;
  avgLoanRate: number;
  avgDepositRate: number;
  headquarters: string;
}

export interface FxRate {
  code: string;
  nameEn: string;
  nameAr: string;
  buy: number;
  sell: number;
  change: number;
}

export interface MarketItem {
  id: string;
  nameAr: string;
  nameEn: string;
  governorate: string;
  specialtyAr: string;
  specialtyEn: string;
  address: string;
  phone: string;
}

export interface InquiryItem {
  id: string;
  merchantName: string;
  merchantPhone: string;
  subject: string;
  details: string;
  amountDelayed: number;
  status: 'open' | 'escalated' | 'resolved';
  createdAt: string;
}

export interface PromotionItem {
  id: string;
  title: string;
  advertiser: string;
  phone: string;
  category: 'monthly' | 'seasonal' | 'official_holiday' | 'national_occasion';
  discountText: string;
  description: string;
  validUntil: string;
  budget: number;
  createdAt: string;
}

export interface AppAlert {
  id: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  severity: 'info' | 'warning' | 'urgent' | 'success' | 'friendly';
  sound: 'none' | 'chime' | 'warning';
  recipientName: string;
  read: boolean;
  createdAt: string;
  category: 'payment' | 'fee' | 'fraud' | 'installment' | 'welcome' | 'system';
}

export interface MonthlyExpenseInputs {
  salesRevenue: number;
  costOfGoods: number;
  rent: number;
  salaries: number;
  ownerSalary: number;
  electricity: number;
  taxes: number;
  advertising: number;
  spoilage: number;
  shippingPackaging: number;
  storageCommissions: number;
}

export interface AppDatabase {
  users: UserAccount[];
  merchants: Merchant[];
  customerDeals: CustomerDeal[];
  inventory: InventoryItem[];
  transactions: FinancialTransaction[];
  feeBrackets: FeeBracket[];
  benchmarks: MarketBenchmark[];
  messages: ChatMessage[];
  tasks: AppTask[];
  goodsSources: GoodsSource[];
  branches: Branch[];
  transportPlans: TransportPlan[];
  banks: BankEntry[];
  fxRates: FxRate[];
  fxLastUpdatedAt?: string;
  customTradeTypes: CustomTradeType[];
  additionalMarkets: MarketItem[];
  inquiries: InquiryItem[];
  promotions: PromotionItem[];
  alerts: AppAlert[];
  monthlyExpenses: MonthlyExpenseInputs;
  officialDownloads: number;
  ownerBankAccounts: string[];
  avgBankInterestRate: number;
  lastWelcomeBroadcastAt: string;
  rotatingNoticeIndex: number;
}
