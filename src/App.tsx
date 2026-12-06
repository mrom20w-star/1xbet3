/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Wrench } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ApplePage } from './components/ApplePage';
import { AuthPage } from './components/AuthPage';
import { CrashPage } from './components/CrashPage';
import { DepositPage } from './components/DepositPage';
import { LobbyPage } from './components/LobbyPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { QuickGamePage } from './components/QuickGamePage';
import { ToastContainer } from './components/ToastContainer';
import { WithdrawPage } from './components/WithdrawPage';

const PlatformRouter: React.FC = () => {
  const { route, user, settings } = useApp();

  useEffect(() => {
    const brand = settings.platformName?.trim() || '1XBET';
    document.title = `${brand} - منصة الألعاب`;
  }, [settings.platformName]);

  if (settings.maintenanceMode) {
    return (
      <div
        className="min-h-dvh w-full bg-[#09203f] text-white flex flex-col items-center justify-center p-6 text-center safe-pt safe-pb"
        dir="rtl"
      >
        <div className="size-16 rounded-2xl bg-amber-500/15 border border-amber-400/30 grid place-items-center mb-4">
          <Wrench className="size-8 text-amber-400" />
        </div>
        <h1 className="text-xl font-extrabold">المنصة تحت الصيانة حالياً</h1>
        <p className="mt-2 text-sm text-white/75 max-w-sm leading-relaxed">
          {settings.announcement || 'نعمل على تحديث الخوادم وتحسين الأداء، يرجى المحاولة بعد قليل.'}
        </p>
      </div>
    );
  }

  if (!user && route !== 'auth') {
    return <AuthPage />;
  }

  switch (route) {
    case 'auth':
      return <AuthPage />;
    case 'crash':
      return <CrashPage />;
    case 'apple':
      return <ApplePage />;
    case 'deposit':
      return <DepositPage />;
    case 'withdraw':
      return <WithdrawPage />;
    case 'quick-game':
      return <QuickGamePage />;
    case 'lobby':
    default:
      return <LobbyPage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-dvh w-full bg-background overflow-x-hidden">
        <ToastContainer />
        <OfflineIndicator />
        <PlatformRouter />
      </div>
    </AppProvider>
  );
}
