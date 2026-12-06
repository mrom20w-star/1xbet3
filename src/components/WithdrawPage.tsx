import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronLeft, Copy, RefreshCw, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/platformData';
import { PaymentMethod } from '../types';
import { PaymentMethodLogo } from './PaymentLogos';

export const WithdrawPage: React.FC = () => {
  const {
    user,
    paymentMethods,
    withdrawals,
    deposits,
    minDepositForWithdraw,
    navigate,
    submitWithdrawal,
    toast,
  } = useApp();

  const [showHistory, setShowHistory] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [doneMethod, setDoneMethod] = useState<PaymentMethod | null>(null);
  const [pendingWarn, setPendingWarn] = useState(false);

  const accountNo = user?.account_number ?? '847291053';
  const pendingWithdrawal = withdrawals.find((w) => w.status === 'pending');

  const approvedDepositTotal = deposits
    .filter((d) => d.status === 'approved')
    .reduce((acc, d) => acc + d.amount, 0);
  const canWithdraw = approvedDepositTotal >= minDepositForWithdraw;

  const recommended = paymentMethods.filter((m) => m.allow_withdraw);

  function handlePickMethod(m: PaymentMethod) {
    if (pendingWithdrawal) {
      setPendingWarn(true);
      return;
    }
    setSelectedMethod(m);
  }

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
        <h1 className="text-lg font-semibold text-[#5b7285]">سحب الأموال</h1>
        <button
          type="button"
          onClick={() => toast.info('تم تحديث رصيد السحب')}
          className="text-[#5b7285] p-1"
          aria-label="تحديث"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Account Header */}
      <div className="px-4 pt-4 pb-4 bg-[#e6ebec]">
        <div className="flex items-center gap-2">
          <span className="text-[#1b3a53] font-bold text-lg tracking-wide tabular-nums" dir="ltr">
            السحب من الحساب {accountNo}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(accountNo);
              toast.success('تم نسخ رقم الحساب');
            }}
            className="text-[#2e7d32] p-1"
            aria-label="نسخ"
          >
            <Copy size={20} />
          </button>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="bg-[#2f6b34] text-white px-4 py-3 text-base font-medium">طرق الدفع</div>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="bg-[#2f6b34] text-white px-4 py-3 text-base font-medium flex items-center gap-2"
          >
            <span>طلبات السحب</span>
            <ChevronDown
              size={20}
              className={`transition-transform ${showHistory ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        <div className="mt-3 text-sm text-[#1b3a53] text-right" dir="rtl">
          الرصيد المتاح:{' '}
          <b className="tabular-nums">{formatMoney(user?.balance ?? 0)}</b> جنيه
        </div>

        {showHistory && (
          <div className="mt-3 bg-white divide-y border border-[#d9dcdd]" dir="rtl">
            {withdrawals.length === 0 && (
              <p className="p-3 text-sm text-[#5b7285] text-center">لا توجد طلبات سحب</p>
            )}
            {withdrawals.map((w) => (
              <div key={w.id} className="flex items-center justify-between p-3 text-sm">
                <span className="font-semibold text-[#1b3a53] tabular-nums">
                  {formatMoney(w.amount)} ج.م
                </span>
                <span className="text-[#5b7285] tabular-nums" dir="ltr">
                  {w.wallet_number}
                </span>
                <span className="text-xs font-semibold text-[#2f6b34]">
                  {w.status === 'pending'
                    ? 'قيد المراجعة'
                    : w.status === 'approved'
                      ? 'مقبول'
                      : 'مرفوض'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <WithdrawGroup title="موصى بها" methods={recommended} onPick={handlePickMethod} />

      {selectedMethod && (
        <WithdrawModal
          method={selectedMethod}
          balance={user?.balance ?? 0}
          canWithdraw={canWithdraw}
          minDeposit={minDepositForWithdraw}
          onClose={() => setSelectedMethod(null)}
          onSubmit={(amount, walletNumber) => {
            submitWithdrawal({ method: selectedMethod, amount, walletNumber });
            setDoneMethod(selectedMethod);
            setSelectedMethod(null);
          }}
        />
      )}

      {pendingWarn && pendingWithdrawal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4"
          onClick={() => setPendingWarn(false)}
        >
          <div
            className="w-full max-w-sm bg-white p-5 space-y-4 text-right"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-bold text-[#1b3a53] text-base">لديك طلب سحب معلق بالفعل</h2>
            <p className="text-sm text-[#5b7285]">
              المبلغ: {pendingWithdrawal.amount.toFixed(2)} جنيه — المحفظة:{' '}
              {pendingWithdrawal.wallet_number}
            </p>
            <button
              type="button"
              onClick={() => setPendingWarn(false)}
              className="w-full bg-[#2f6b34] text-white py-2.5 text-sm font-semibold"
            >
              موافق
            </button>
          </div>
        </div>
      )}

      {doneMethod && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4"
          onClick={() => {
            setDoneMethod(null);
            setShowHistory(true);
          }}
        >
          <div
            className="w-full max-w-sm bg-white p-6 text-center space-y-4"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <PaymentMethodLogo methodKey={doneMethod.key} className="h-12" />
            <CheckCircle2 className="size-12 text-[#2f6b34] mx-auto" />
            <p className="text-[#1b3a53] font-bold text-base">تم إنشاء طلب السحب بنجاح.</p>
            <button
              type="button"
              onClick={() => {
                setDoneMethod(null);
                setShowHistory(true);
              }}
              className="w-full bg-[#2f6b34] text-white py-3 font-semibold text-base"
            >
              عرض الطلبات
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const WithdrawGroup: React.FC<{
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

const WithdrawModal: React.FC<{
  method: PaymentMethod;
  balance: number;
  canWithdraw: boolean;
  minDeposit: number;
  onClose: () => void;
  onSubmit: (amount: number, walletNumber: string) => void;
}> = ({ method, balance, canWithdraw, minDeposit, onClose, onSubmit }) => {
  const { toast } = useApp();
  const minWithdraw = method.min_withdraw || 50;
  const [amountStr, setAmountStr] = useState(minWithdraw.toFixed(2));
  const [walletNumber, setWalletNumber] = useState('');

  function handleConfirm() {
    if (!canWithdraw) {
      toast.error(`يجب إيداع ${minDeposit} جنيه على الأقل قبل كل عملية سحب`);
      return;
    }
    const val = parseFloat(amountStr);
    if (!val || val < minWithdraw) {
      toast.error(`أقل مبلغ للسحب ${minWithdraw} جنيه`);
      return;
    }
    if (val > 30000) {
      toast.error('أقصى مبلغ للسحب 30000 جنيه');
      return;
    }
    if (val > balance) {
      toast.error('الرصيد غير كافٍ');
      return;
    }
    if (!walletNumber.trim()) {
      toast.error('الرجاء إدخال رقم المحفظة');
      return;
    }
    onSubmit(val, walletNumber.trim());
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4"
      onClick={onClose}
    >
      <div className="w-full max-w-md bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="relative flex items-center justify-center py-8 px-4">
          <PaymentMethodLogo methodKey={method.key} />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 text-[#8ba0ae]"
            aria-label="إغلاق"
          >
            <X size={26} />
          </button>
        </div>
        <div className="bg-[#eef1f2] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <label className="flex-1 text-[#1b3a53] font-bold text-sm leading-tight text-right" dir="rtl">
              المبلغ (الحد الأدنى {minWithdraw.toFixed(2)} ج.م / الحد الأقصى 30,000.00 ج.م):
            </label>
            <input
              type="number"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-40 border border-[#c9d3d8] bg-white px-3 py-2 text-center text-lg text-[#5b7285] tabular-nums"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="flex-1 text-[#1b3a53] text-sm text-right" dir="rtl">
              رقم هاتفك {method.label}:
            </label>
            <input
              value={walletNumber}
              onChange={(e) => setWalletNumber(e.target.value)}
              placeholder="11 رقمًا"
              dir="ltr"
              className="w-40 border border-[#c9d3d8] bg-white px-3 py-2 text-center text-lg text-[#5b7285] tabular-nums"
            />
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full bg-[#2f6b34] text-white py-4 text-lg font-semibold tracking-wide hover:bg-[#27592b] transition-colors"
          >
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
};
