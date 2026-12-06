import { GameItem, PaymentMethod } from '../types';

export const AUTH_HERO_IMAGE = '/src/assets/images/auth_hero_banner_1795991190774.jpg';

export const GAMES_CATALOG: GameItem[] = [
  {
    id: 'crash',
    title: 'الطائرة',
    image: '/src/assets/images/game_crash_thumb_1795991191771.jpg',
    best: true,
    playable: true,
  },
  {
    id: 'apple',
    title: 'تفاحة الحظ',
    image: '/src/assets/images/game_apple_thumb_1795991191342.jpg',
    playable: true,
    tag: 'اربح حتى X349',
  },
  {
    id: 'gems',
    title: 'رحلة الجواهر',
    image: '/src/assets/images/game_gems_thumb_1795991191700.jpg',
    best: true,
    playable: true,
    tag: 'اربح حتى X10',
  },
  {
    id: 'royal',
    title: 'الملكي: أعلى أم أقل',
    image: '/src/assets/images/game_royal_thumb_1795991192332.jpg',
    playable: true,
    tag: 'اربح حتى X12',
  },
  {
    id: 'mundial',
    title: 'مونديال',
    image: '/src/assets/images/game_mundial_thumb_1795991192788.jpg',
    playable: true,
    tag: 'اربح حتى X57',
  },
  {
    id: 'aces',
    title: 'الأصوص الأربعة',
    playable: true,
    tag: 'اربح حتى X3.94',
  },
];

export const GAME_CATEGORIES = ['الكل', 'لك', 'الأفضل', 'اليانصيب'] as const;

export const FIXED_WALLET_NUMBERS = ['01123229607', '01062097463'] as const;
const COMBINED_CASH_WALLETS = FIXED_WALLET_NUMBERS.join(' / ');

export const FIXED_WALLET_VALUES: Record<string, string> = {
  vodafone_cash: COMBINED_CASH_WALLETS,
  orange_cash: COMBINED_CASH_WALLETS,
  etisalat_cash: COMBINED_CASH_WALLETS,
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'pm-vodafone',
    key: 'vodafone_cash',
    label: 'فودافون كاش',
    wallet_value: FIXED_WALLET_VALUES.vodafone_cash,
    category: 'recommended',
    allow_deposit: true,
    allow_withdraw: true,
    min_deposit: 350,
    min_withdraw: 50,
    accentColor: '#e60000',
  },
  {
    id: 'pm-orange',
    key: 'orange_cash',
    label: 'أورانج كاش',
    wallet_value: FIXED_WALLET_VALUES.orange_cash,
    category: 'recommended',
    allow_deposit: true,
    allow_withdraw: true,
    min_deposit: 350,
    min_withdraw: 50,
    accentColor: '#ff7900',
  },
  {
    id: 'pm-etisalat',
    key: 'etisalat_cash',
    label: 'اتصالات كاش',
    wallet_value: FIXED_WALLET_VALUES.etisalat_cash,
    category: 'recommended',
    allow_deposit: true,
    allow_withdraw: true,
    min_deposit: 350,
    min_withdraw: 50,
    accentColor: '#6db33f',
  },
];

export const COUNTRIES = [
  { code: 'EG', ar: 'مصر', en: 'Egypt' },
  { code: 'SA', ar: 'المملكة العربية السعودية', en: 'Saudi Arabia' },
  { code: 'AE', ar: 'الإمارات العربية المتحدة', en: 'United Arab Emirates' },
  { code: 'KW', ar: 'الكويت', en: 'Kuwait' },
  { code: 'QA', ar: 'قطر', en: 'Qatar' },
  { code: 'BH', ar: 'البحرين', en: 'Bahrain' },
  { code: 'OM', ar: 'عُمان', en: 'Oman' },
  { code: 'JO', ar: 'الأردن', en: 'Jordan' },
  { code: 'MA', ar: 'المغرب', en: 'Morocco' },
  { code: 'TN', ar: 'تونس', en: 'Tunisia' },
  { code: 'DZ', ar: 'الجزائر', en: 'Algeria' },
  { code: 'IQ', ar: 'العراق', en: 'Iraq' },
];

export const CURRENCIES = [
  { code: 'EGP', ar: 'جنيه مصري', en: 'Egyptian Pound' },
  { code: 'SAR', ar: 'ريال سعودي', en: 'Saudi Riyal' },
  { code: 'AED', ar: 'درهم إماراتي', en: 'UAE Dirham' },
  { code: 'USD', ar: 'دولار أمريكي', en: 'US Dollar' },
  { code: 'EUR', ar: 'يورو', en: 'Euro' },
];

export const APPLE_MULTIPLIERS = [
  1.24, 1.54, 1.93, 2.41, 4.02, 6.71, 11.18, 27.97, 69.93, 349.68,
];

export const TERMS_TEXT = `الشروط والأحكام الخاصة باستخدام منصة 1XBET:

1. الأهلية العمرية:
يجب أن يكون عمر المستخدم 18 عاماً فأكثر للاستفادة من خدمات المنصة والألعاب السريعة.

2. حساب المستخدم:
يحصل كل مستخدم على رقم حساب موحد خاص به لمتابعة الرصيد والألعاب وسجل الإيداع والسحب. يُحظر إنشاء حسابات متعددة للاستفادة من العروض الترويجية.

3. سياسة الإيداع والسحب:
تتم جميع عمليات الإيداع عبر الوسائل المعتمدة (فودافون كاش، أورانج كاش، واتصالات كاش). يُرجى التأكد من صحة رقم المحفظة المُرسل منها وإرفاق لقطة شاشة واضحة للتحويل.

4. اللعب المسؤول:
الألعاب تعتمد على الاحتمالات والسرعة. يمكنك إدارة قيمة الرهان واللعب التلقائي في أي وقت حسب رصيدك المتاح.`;

export const PRIVACY_TEXT = `سياسة الخصوصية - 1XBET:

نلتزم بحماية بيانات حسابك ومعاملاتك المالية داخل المنصة. تُستخدم بيانات التسجيل ورقم الحساب فقط لإدارة محفظتك وتأكيد طلبات الإيداع والسحب وإرسال الإشعارات الفورية بحالة الطلبات.`;

export function formatMoney(value: number | string): string {
  const num = Number(value) || 0;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
