import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Copy,
  FileText,
  Mail,
  Phone,
  Search,
  Share2,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COUNTRIES,
  CURRENCIES,
  PRIVACY_TEXT,
  TERMS_TEXT,
} from '../data/platformData';
import { SportsDoodlePattern } from './GameVisuals';

type AuthMode = 'choose' | 'oneclick' | 'email' | 'phone' | 'login';

interface PickerOption {
  code: string;
  ar: string;
  en: string;
}

const SearchablePicker: React.FC<{
  label: string;
  required?: boolean;
  options: PickerOption[];
  value: string;
  onChange: (code: string) => void;
  title?: string;
}> = ({ label, required, options, value, onChange, title }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = options.find((o) => o.code === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.ar.toLowerCase().includes(q) ||
        o.en.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q)
    );
  }, [query, options]);

  return (
    <div>
      <div className="text-sm text-muted-foreground mb-1">
        {label} {required && <span className="text-primary">*</span>}
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between border-b border-input pb-2"
      >
        <span className="text-base text-foreground">
          {selected ? `${selected.ar} (${selected.code})` : 'اختر'}
        </span>
        <ChevronDown className="size-5 text-muted-foreground" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="bg-card w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="font-semibold">{title ?? label}</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق">
                <X className="size-5 text-muted-foreground" />
              </button>
            </div>
            <div className="p-3">
              <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                <Search className="size-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="بحث..."
                  className="flex-1 bg-transparent outline-none text-sm"
                />
              </div>
            </div>
            <div className="overflow-y-auto px-2 pb-4">
              {filtered.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    onChange(opt.code);
                    setOpen(false);
                    setQuery('');
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-start hover:bg-muted"
                >
                  <span className="text-sm">
                    {opt.ar}{' '}
                    <span className="text-muted-foreground">({opt.code})</span>
                  </span>
                  {opt.code === value && <Check className="size-4 text-primary" />}
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-8">لا توجد نتائج</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AuthPage: React.FC = () => {
  const { registerOneClick, registerEmailOrPhone, loginWithCredentials, navigate, toast } =
    useApp();

  const [mode, setMode] = useState<AuthMode>('choose');
  const [country, setCountry] = useState('EG');
  const [currency, setCurrency] = useState('EGP');
  const [promoCode, setPromoCode] = useState('');
  const [bonusType, setBonusType] = useState('رياضة');
  const [agreed, setAgreed] = useState(true);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [generatedCreds, setGeneratedCreds] = useState<{
    id: string;
    password: string;
  } | null>(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const inputClass =
    'w-full bg-transparent border-b border-input focus:border-primary outline-none py-2 text-base';

  function handleOneClickSubmit() {
    if (!agreed) {
      toast.error('يجب الموافقة على الشروط والأحكام');
      return;
    }
    const res = registerOneClick({
      country,
      currency,
      bonusType,
      promoCode,
    });
    setGeneratedCreds({ id: res.accountNumber, password: res.password });
    toast.success('تم إنشاء الحساب بنجاح');
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'login') {
      if (!identifier.trim()) {
        toast.error('أدخل البريد الإلكتروني أو رقم الحساب');
        return;
      }
      const ok = await loginWithCredentials(identifier.trim());
      if (ok) {
        toast.success('تم تسجيل الدخول بنجاح');
      }
      return;
    }
    if (!agreed) {
      toast.error('يجب الموافقة على الشروط والأحكام');
      return;
    }
    if (mode === 'email') {
      if (!username.trim() || !email.trim() || password.length < 6) {
        toast.error('يرجى استكمال البيانات (كلمة المرور 6 أحرف على الأقل)');
        return;
      }
      registerEmailOrPhone({
        mode: 'email',
        username: username.trim(),
        emailOrPhone: email.trim(),
        password,
        country,
        currency,
      });
      toast.success('تم إنشاء الحساب بنجاح');
    } else if (mode === 'phone') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 8 || password.length < 6) {
        toast.error('تحقق من رقم الهاتف وكلمة المرور');
        return;
      }
      registerEmailOrPhone({
        mode: 'phone',
        username: digits,
        emailOrPhone: digits,
        password,
        country,
        currency,
      });
      toast.success('تم إنشاء الحساب برقم الهاتف');
    }
  }

  if (mode === 'oneclick') {
    return (
      <div className="min-h-dvh w-full bg-muted flex flex-col safe-pt" dir="rtl">
        <div className="bg-card px-4 pt-5 pb-3 flex items-center">
          <button
            type="button"
            onClick={() => setMode('choose')}
            className="text-muted-foreground p-1"
            aria-label="رجوع"
          >
            <ChevronLeft className="size-7 rotate-180" />
          </button>
          <div className="flex-1 text-center -ml-8">
            <div className="text-xl font-semibold text-muted-foreground">التسجيل</div>
            <div className="text-sm text-muted-foreground">بنقرة واحدة</div>
          </div>
        </div>

        <div className="flex-1 px-4 pt-5 pb-36 w-full max-w-2xl mx-auto">
          <div className="rounded-2xl bg-card p-5 space-y-7 shadow-sm">
            <SearchablePicker
              label="الدولة"
              required
              options={COUNTRIES}
              value={country}
              onChange={setCountry}
              title="اختر الدولة"
            />
            <SearchablePicker
              label="العملة"
              required
              options={CURRENCIES}
              value={currency}
              onChange={setCurrency}
              title="اختر العملة"
            />
            <div>
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="كود الخصم (إن وجد)"
                className={`${inputClass} placeholder:text-muted-foreground`}
              />
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">البونص</div>
              <div className="flex items-center justify-between border-b border-input pb-2">
                <select
                  value={bonusType}
                  onChange={(e) => setBonusType(e.target.value)}
                  className="bg-transparent outline-none text-base appearance-none flex-1"
                >
                  <option value="رياضة">بونص الرياضة</option>
                  <option value="كازينو">بونص الكازينو</option>
                  <option value="بدون">بدون بونص</option>
                </select>
                <ChevronDown className="size-5 text-muted-foreground" />
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="w-full flex items-center justify-center gap-2 text-primary text-sm font-bold"
            >
              <FileText className="size-4" />
              <span>الشروط والأحكام</span>
            </button>

            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="w-full flex items-center justify-center gap-2 text-primary text-sm font-bold"
            >
              <FileText className="size-4" />
              <span>سياسة الخصوصية</span>
            </button>

            <label className="flex items-start gap-3 pt-2 cursor-pointer">
              <button
                type="button"
                onClick={() => setAgreed((v) => !v)}
                className={`mt-0.5 size-6 rounded-lg shrink-0 flex items-center justify-center border ${
                  agreed ? 'bg-primary border-primary' : 'bg-card border-border'
                }`}
              >
                {agreed && <Check className="size-4 text-primary-foreground" />}
              </button>
              <span className="text-sm leading-relaxed text-foreground">
                أنا أبلغ من العمر 18 عامًا فأكثر وأؤكد أنني قرأت ووافقت على الشروط والأحكام وسياسة الخصوصية الخاصة بالشركة.
              </span>
            </label>
          </div>
        </div>

        <div className="fixed bottom-0 inset-x-0 bg-card rounded-t-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-border">
          <button
            type="button"
            onClick={handleOneClickSubmit}
            disabled={!agreed}
            className="w-full max-w-2xl mx-auto block rounded-xl bg-primary text-primary-foreground text-base font-semibold py-3 disabled:opacity-60"
          >
            تسجيل
          </button>
        </div>

        {generatedCreds && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-card rounded-2xl max-w-sm w-full p-6 space-y-5 shadow-xl text-center">
              <div className="mx-auto size-16 rounded-full bg-primary/15 flex items-center justify-center">
                <span className="size-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <Check className="size-7" strokeWidth={3} />
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-foreground">تم التسجيل بنجاح!</h2>
              <div className="rounded-xl bg-muted/60 p-4 space-y-3 text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">اسم المستخدم</span>
                  <span className="font-mono font-bold text-foreground tabular-nums" dir="ltr">
                    {generatedCreds.id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">كلمة المرور</span>
                  <span className="font-mono font-bold text-foreground" dir="ltr">
                    {generatedCreds.password}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${generatedCreds.id} / ${generatedCreds.password}`
                    );
                    toast.success('تم النسخ');
                  }}
                  className="rounded-xl bg-muted py-2.5 text-sm flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <Copy className="size-4" /> نسخ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.share) {
                      navigator
                        .share({
                          text: `رقم الحساب: ${generatedCreds.id}\nكلمة المرور: ${generatedCreds.password}`,
                        })
                        .catch(() => {});
                    } else {
                      navigator.clipboard?.writeText(
                        `${generatedCreds.id} / ${generatedCreds.password}`
                      );
                      toast.success('تم النسخ');
                    }
                  }}
                  className="rounded-xl bg-muted py-2.5 text-sm flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <Share2 className="size-4" /> مشاركة
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGeneratedCreds(null);
                  navigate('lobby');
                }}
                className="w-full rounded-xl bg-primary text-primary-foreground text-base font-semibold py-3"
              >
                التالي
              </button>
            </div>
          </div>
        )}

        {legalModal && (
          <LegalModal kind={legalModal} onClose={() => setLegalModal(null)} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-muted flex flex-col safe-pb" dir="rtl">
      <div className="h-[34vh] min-h-[220px] max-h-[340px] w-full shrink-0 overflow-hidden bg-[#e4e8ec]">
        <SportsDoodlePattern />
      </div>

      <div className="flex-1 -mt-6 rounded-t-3xl bg-muted px-5 pt-7 pb-10 w-full">
        {mode === 'choose' ? (
          <>
            <h1 className="text-3xl font-extrabold mb-6 text-foreground">التسجيل</h1>
            <div className="space-y-2.5">
              <AuthMethodCard
                icon={<Zap className="size-5 fill-primary text-primary" />}
                label="بنقرة واحدة"
                onClick={() => setMode('oneclick')}
              />
              <AuthMethodCard
                icon={<Mail className="size-5 text-primary" />}
                label="بالبريد الإلكتروني"
                onClick={() => setMode('email')}
              />
              <AuthMethodCard
                icon={<Phone className="size-5 text-primary" />}
                label="برقم الهاتف"
                onClick={() => setMode('phone')}
              />
            </div>

            <div className="mt-5 text-center text-muted-foreground text-sm">
              لديك حساب بالفعل؟{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-primary font-bold"
              >
                تسجيل الدخول
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setMode('choose')}
              className="mb-4 flex items-center gap-1 text-sm text-muted-foreground"
            >
              <ChevronLeft className="size-4 rotate-180" /> رجوع
            </button>
            <h1 className="text-3xl font-extrabold mb-6 text-foreground">
              {mode === 'login'
                ? 'تسجيل الدخول'
                : mode === 'phone'
                  ? 'التسجيل برقم الهاتف'
                  : 'التسجيل بالبريد'}
            </h1>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              {mode === 'email' && (
                <div>
                  <label htmlFor="auth-username" className="block text-sm text-muted-foreground mb-2">
                    اسم المستخدم
                  </label>
                  <input
                    id="auth-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              )}

              {mode === 'login' ? (
                <div>
                  <label htmlFor="auth-id" className="block text-sm text-muted-foreground mb-2">
                    البريد الإلكتروني أو رقم الهاتف / الحساب
                  </label>
                  <input
                    id="auth-id"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              ) : mode === 'phone' ? (
                <>
                  <div>
                    <label htmlFor="auth-phone" className="block text-sm text-muted-foreground mb-2">
                      رقم الهاتف
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className={inputClass}
                      required
                    />
                  </div>
                  <SearchablePicker
                    label="الدولة"
                    required
                    options={COUNTRIES}
                    value={country}
                    onChange={setCountry}
                    title="اختر الدولة"
                  />
                  <SearchablePicker
                    label="العملة"
                    required
                    options={CURRENCIES}
                    value={currency}
                    onChange={setCurrency}
                    title="اختر العملة"
                  />
                </>
              ) : (
                <div>
                  <label htmlFor="auth-email" className="block text-sm text-muted-foreground mb-2">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-pass" className="block text-sm text-muted-foreground mb-2">
                  كلمة المرور
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-primary text-primary-foreground text-base font-semibold py-3.5 shadow-sm"
              >
                {mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
              </button>
            </form>
          </>
        )}
      </div>

      {legalModal && <LegalModal kind={legalModal} onClose={() => setLegalModal(null)} />}
    </div>
  );
};

const AuthMethodCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm active:scale-[0.99] transition"
  >
    <span className="size-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
      {icon}
    </span>
    <span className="text-base font-semibold text-foreground">{label}</span>
  </button>
);

const LegalModal: React.FC<{ kind: 'terms' | 'privacy'; onClose: () => void }> = ({
  kind,
  onClose,
}) => (
  <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div
      className="bg-card rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-base">
          {kind === 'terms' ? 'الشروط والأحكام' : 'سياسة الخصوصية'}
        </h2>
        <button type="button" onClick={onClose} className="text-muted-foreground text-sm">
          إغلاق
        </button>
      </div>
      <div className="overflow-y-auto p-4 text-xs leading-relaxed whitespace-pre-wrap text-foreground/90">
        {kind === 'terms' ? TERMS_TEXT : PRIVACY_TEXT}
      </div>
    </div>
  </div>
);
