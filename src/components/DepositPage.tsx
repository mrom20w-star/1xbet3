import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronLeft, Copy, RefreshCw, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import { PaymentMethodLogo } from './PaymentLogos';

export const DepositPage: React.FC = () => {
  const { user, paymentMethods, deposits, settings, navigate, submitDeposit, toast } = useApp();

  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [doneMethod, setDoneMethod] = useState<PaymentMethod | null>(null);
  const [pendingWarn, setPendingWarn] = useState(false);

  const pendingDeposit = deposits.find((d) => d.status === 'pending');
  const accountNo = user?.account_number ?? '847291053';

  function handlePickMethod(method: PaymentMethod) {
    if (pendingDeposit) {
      setPendingWarn(true);
      return;
    }
    setSelectedMethod(method);
  }

  function copyAccount() {
    navigator.clipboard?.writeText(accountNo);
    toast.success('تم نسخ رقم الحساب');
  }

  const recommended = paymentMethods.filter((m) => m.allow_deposit);

  return (
    <div className="min-h-dvh w-full bg-[#eef1f2] pb-[max(2.5rem,env(safe-area-inset-bottom))]" dir="ltr">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4 bg-white">
        <button
          type="button"
          onClick={() => navigate('lobby')}
          className="text-[#5b7285] p-1"
          aria-label="رجوع"
        >
          <ChevronLeft size={26} />
        </button>
        <h1 className="text-lg font-semibold text-[#5b7285]">إيداع الأموال</h1>
        <button
          type="button"
          onClick={() => toast.info('تم تحديث طرق الدفع المتاحة')}
          className="text-[#5b7285] p-1"
          aria-label="تحديث"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Account & FAQ Section */}
      <div className="px-4 pt-4 pb-4 bg-[#e6ebec]">
        <div className="flex items-center gap-2">
          <span className="text-[#1b3a53] font-bold text-lg tracking-wide tabular-nums" dir="ltr">
            الحساب {accountNo}
          </span>
          <button
            type="button"
            onClick={copyAccount}
            className="text-[#2e7d32] p-1"
            aria-label="نسخ رقم الحساب"
          >
            <Copy size={20} />
          </button>
        </div>

        <div className="mt-3 inline-block bg-[#2f6b34] text-white px-4 py-3 text-base font-medium">
          طرق الدفع
        </div>

        {[
          {
            id: 'agent',
            title: 'اصبح وكيل تيم كاش',
            body: 'تواصل مع الدعم لتصبح وكيل معتمد وتحصل على عمولة على كل عملية إيداع.',
          },
          {
            id: 'issue',
            title: 'مشكلة خاصة بالايداع',
            body: 'لو حولت المبلغ ولم يصل خلال 10 دقائق، ارسل صورة الحوالة للدعم مع رقم الحساب.',
          },
        ].map((faq) => (
          <div key={faq.id} className="mt-4 bg-[#d9dcdd]">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
              className="w-full flex items-center gap-4 px-4 py-4"
            >
              <span className="w-12 h-12 rounded-full bg-[#20313c] text-white flex items-center justify-center text-2xl font-bold shrink-0">
                !
              </span>
              <span className="flex-1 text-right text-[#1b3a53] text-lg font-medium" dir="rtl">
                {faq.title}
              </span>
              <ChevronDown
                size={24}
                className={`text-[#20313c] transition-transform ${
                  openFaq === faq.id ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openFaq === faq.id && (
              <p className="px-4 pb-4 text-sm text-[#33474f] text-right leading-relaxed" dir="rtl">
                {faq.body}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Recommended Methods */}
      <MethodGroup title="موصى بها" methods={recommended} onPick={handlePickMethod} />

      {/* Deposit Modal */}
      {selectedMethod && (
        <DepositModal
          method={selectedMethod}
          onClose={() => setSelectedMethod(null)}
          onSubmit={(payload) => {
            submitDeposit({ method: selectedMethod, ...payload });
            setDoneMethod(selectedMethod);
            setSelectedMethod(null);
          }}
        />
      )}

      {/* Pending Deposit Alert */}
      {pendingWarn && pendingDeposit && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4"
          onClick={() => setPendingWarn(false)}
        >
          <div
            className="w-full max-w-sm bg-white p-5 space-y-4 text-right"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-bold text-[#1b3a53] text-base">لديك طلب إيداع معلق بالفعل</h2>
            <p className="text-sm text-[#5b7285] leading-relaxed">
              المبلغ: {pendingDeposit.amount.toFixed(2)} ج.م عبر {pendingDeposit.methodLabel}.
              طلب الإيداع قيد المراجعة من الإدارة، وسيتم إضافة الرصيد فور التأكيد.
            </p>
            <button
              type="button"
              onClick={() => setPendingWarn(false)}
              className="w-full bg-[#2f6b34] text-white py-2.5 text-sm font-semibold"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* Success Dialog */}
      {doneMethod && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4"
          onClick={() => {
            setDoneMethod(null);
            navigate('lobby');
          }}
        >
          <div
            className="w-full max-w-sm bg-white p-6 text-center space-y-4"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <PaymentMethodLogo methodKey={doneMethod.key} className="h-12" />
            <CheckCircle2 className="size-12 text-[#2f6b34] mx-auto" />
            <p className="text-[#1b3a53] font-bold text-base">تم إنشاء طلب الإيداع بنجاح.</p>
            <p className="text-xs text-[#5b7285]">
              طلب الإيداع قيد المراجعة من الإدارة، وسيتم إضافة الرصيد لحسابك فور التأكيد.
            </p>
            <button
              type="button"
              onClick={() => {
                setDoneMethod(null);
                navigate('lobby');
              }}
              className="w-full bg-[#2f6b34] text-white py-3 font-semibold text-base"
            >
              موافق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const MethodGroup: React.FC<{
  title: string;
  methods: PaymentMethod[];
  onPick: (m: PaymentMethod) => void;
}> = ({ title, methods, onPick }) => (
  <div className="bg-[#d7e7d3] px-4 py-5">
    <h2 className="text-center text-[#1b3a53] tracking-wide text-base font-bold mb-4">{title}</h2>
    <div className="grid grid-cols-2 gap-4">
      {methods.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => onPick(m)}
          className="overflow-hidden text-left shadow-sm active:scale-[0.98] transition-transform"
        >
          <div className="bg-white h-24 flex items-center justify-center p-3">
            <PaymentMethodLogo methodKey={m.key} />
          </div>
          <div className="py-3 px-2 text-center text-sm font-medium bg-[#4d4d4d] text-white">
            {m.label}
          </div>
        </button>
      ))}
    </div>
  </div>
);

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('read error'));
    reader.readAsDataURL(file);
  });
}

const DepositModal: React.FC<{
  method: PaymentMethod;
  onClose: () => void;
  onSubmit: (data: {
    amount: number;
    senderWallet: string;
    proofName?: string;
    proofPreview?: string;
  }) => void;
}> = ({ method, onClose, onSubmit }) => {
  const { settings, toast } = useApp();
  const minDeposit = settings.minDeposit || method.min_deposit || 350;
  const maxDeposit = settings.maxDeposit > 0 ? settings.maxDeposit : 30000;

  const [amountStr, setAmountStr] = useState('');
  const [senderWallet, setSenderWallet] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  function handleConfirm() {
    const val = parseFloat(amountStr);
    if (!val || val < minDeposit) {
      toast.error(`أقل مبلغ للإيداع ${minDeposit} جنيه`);
      return;
    }
    if (val > maxDeposit) {
      toast.error(`أقصى مبلغ للإيداع ${maxDeposit} جنيه`);
      return;
    }
    if (!/^[0-9]{8,16}$/.test(senderWallet.trim())) {
      toast.error('اكتب رقمك الصحيح الذى ارسلت منه');
      return;
    }
    if (!proofFile) {
      toast.error('لازم ترفع سكرين شوت للتحويل');
      return;
    }
    onSubmit({
      amount: val,
      senderWallet: senderWallet.trim(),
      proofName: proofFile.name,
      proofPreview: proofPreview ?? undefined,
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white max-w-md mx-auto my-8 w-[92%]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end p-3">
          <button type="button" onClick={onClose} className="text-[#9aa5aa]" aria-label="إغلاق">
            <X size={26} />
          </button>
        </div>
        <div className="flex justify-center pb-6 px-4">
          <PaymentMethodLogo methodKey={method.key} />
        </div>

        <div className="bg-[#eef1f2] p-4 space-y-4">
          <div className="bg-[#2f6b34] text-white text-base leading-snug p-4 text-right" dir="rtl">
            قبل إنشاء الطلب، حوّل المبلغ خلال 10 دقائق باستخدام بيانات الدفع الموضحة أدناه.
          </div>

          <div className="space-y-2" dir="rtl">
            <div className="text-[#1b3a53] text-sm font-semibold">أرقام المحفظة المتاحة للتحويل:</div>
            {method.wallet_value
              .split('/')
              .map((num) => num.trim())
              .filter(Boolean)
              .map((walletNum, idx) => (
                <div
                  key={walletNum}
                  className="flex items-center justify-between gap-3 bg-white border border-[#c7cfd3] px-3 py-2"
                >
                  <span className="text-[#5b7285] text-xs font-medium">
                    محفظة {idx + 1}
                  </span>
                  <span className="text-[#1b3a53] text-base font-bold tabular-nums" dir="ltr">
                    {walletNum}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(walletNum);
                      toast.success(`تم نسخ الرقم ${walletNum}`);
                    }}
                    className="text-[#6ba24f] p-1"
                    aria-label={`نسخ ${walletNum}`}
                  >
                    <Copy size={19} />
                  </button>
                </div>
              ))}
          </div>

                  <div className="flex items-start gap-3">
            <div className="flex-1 text-[#1b3a53] font-bold text-sm leading-snug text-right" dir="rtl">
              المبلغ (الحد الأدنى {minDeposit.toFixed(2)} ج.م / الحد الأقصى {maxDeposit.toLocaleString('en-US')}.00 ج.م):
            </div>
            <input
              type="number"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="0.00"
              className="w-1/2 border border-[#c7cfd3] bg-white px-3 py-3 text-center text-lg tabular-nums"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 text-[#1b3a53] text-sm text-right" dir="rtl">
              اكتب رقمك الذى ارسلت منه:
            </div>
            <input
              value={senderWallet}
              onChange={(e) => setSenderWallet(e.target.value)}
              placeholder="11 رقمًا"
              className="w-1/2 border border-[#c7cfd3] bg-white px-3 py-3 text-center text-lg tabular-nums"
              dir="ltr"
            />
          </div>

          <div className="flex items-start gap-3">
            <div className="flex-1 text-[#1b3a53] text-right text-sm leading-relaxed" dir="rtl">
              قم بتحميل لقطة شاشة للحوالة إلى المحفظة المحددة من تطبيق الدفع الخاص بك، على سبيل المثال: فودافون كاش
              <div className="text-[#8a9599] text-xs mt-1">
                (jpg / jpeg / png — الحد الأقصى لحجم الصورة 20 ميجابايت)
              </div>
            </div>
            <div>
              <div className="deposit-proof-picker relative w-24 h-16 flex items-center justify-center overflow-hidden">
                {proofPreview ? (
                  <img src={proofPreview} alt="إثبات التحويل" className="w-full h-full object-cover" />
                ) : (
                  <Upload size={28} />
                )}
                <input
                  type="file"
                  accept="image/*"
                  aria-label="اختيار صورة إثبات التحويل"
                  className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setProofFile(file);
                      try {
                        const dataUrl = await compressImageToDataUrl(file);
                        setProofPreview(dataUrl);
                      } catch {
                        setProofPreview(URL.createObjectURL(file));
                      }
                    }
                  }}
                />
              </div>
              {proofFile && (
                <div className="text-[10px] mt-1 max-w-24 truncate text-[#1b3a53]">
                  {proofFile.name}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full bg-[#2f6b34] text-white text-lg font-semibold py-4 hover:bg-[#27592b] transition-colors"
          >
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
};
