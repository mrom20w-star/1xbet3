import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex items-center gap-1.5 rounded-full bg-primary/15 text-primary px-3 py-1.5 text-xs font-bold hover:bg-primary/25 transition"
      >
        <Download size={14} />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 rounded-full bg-primary/15 text-primary px-3 py-1.5 text-xs font-bold hover:bg-primary/25 transition"
        >
          <Download size={14} />
          <span>تثبيت للآيفون</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-card p-5 shadow-xl text-right space-y-3"
              dir="rtl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="text-base font-bold text-foreground">تثبيت التطبيق على الآيفون</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="text-muted-foreground"
                >
                  <X size={18} />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-muted-foreground leading-relaxed list-decimal pr-4">
                <li>
                  اضغط على زر <strong className="text-foreground inline-flex items-center gap-1">المشاركة <Share size={14} /></strong> في شريط سفاري.
                </li>
                <li>اختر <strong className="text-foreground">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
                <li>افتح التطبيق من الشاشة الرئيسية ليملأ الشاشة بالكامل.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
