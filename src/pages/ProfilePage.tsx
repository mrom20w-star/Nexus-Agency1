import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  HelpCircle,
  Inbox,
  Landmark,
  MinusSquare,
  PhoneCall,
  PlusSquare,
  TrendingUp,
} from 'lucide-react';
import { BottomBar } from '../components/BottomBar';
import { StatusBadge } from '../components/StatusBadge';
import { t } from '../i18n';
import {
  AccountDesk,
  AppSettings,
  DepositOrder,
  PlatformConfig,
  RoutePath,
  UserProfile,
  WithdrawalOrder,
} from '../types';
import { formatDateTime, formatMoney, formatNumber } from '../utils/format';

export function ProfilePage({
  profile,
  currentAccount,
  config,
  deposits = [],
  withdrawals,
  depositsCount = 0,
  pendingDepositsCount = 0,
  pendingWithdrawalsCount = 0,
  requisitesCount = 0,
  settings,
  onToggle2FA,
  onNavigate,
  onNotify,
}: {
  profile: UserProfile;
  currentAccount: AccountDesk;
  config: PlatformConfig;
  deposits?: DepositOrder[];
  withdrawals: WithdrawalOrder[];
  depositsCount?: number;
  pendingDepositsCount?: number;
  pendingWithdrawalsCount?: number;
  requisitesCount?: number;
  settings: AppSettings;
  onToggle2FA: (enabled: boolean) => Promise<void>;
  onNavigate?: (route: RoutePath) => void;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message?: string) => void;
}) {
  const lang = settings.lang;
  const currLabel = t(lang, 'currencyShort');
  const [accountInfoOpen, setAccountInfoOpen] = useState(true);
  const [balanceHistoryOpen, setBalanceHistoryOpen] = useState(true);
  const [historyTab, setHistoryTab] = useState<'deposit' | 'withdrawals'>('deposit');
  const [page, setPage] = useState(1);

  const safePlayerId = profile.playerId || profile.traderId || 'PL-00000001';
  const safeUuid = currentAccount.uuid || '01a1a848-4f12-7901-b4a2-884019e3c102';
  const safeEmail = profile.email || '—';
  const fixedNumberForAccount =
    (currentAccount.fixedDepositNumber || profile.fixedDepositNumber || config.defaultDepositNumber || '').trim();

  const copyVal = async (val: string) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      onNotify('success', t(lang, 'copied'), val);
    } catch {
      onNotify('error', t(lang, 'copyFailed'));
    }
  };

  const quickSections: Array<{
    route: RoutePath;
    title: string;
    desc: string;
    count?: number;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      route: '/deposits',
      title: t(lang, 'depositsListing'),
      desc: lang === 'ar' ? 'إضافة وحفظ رقم الوكيل أو المدير ومتابعة السجل' : 'Add agent or manager number & view records',
      count: depositsCount,
      icon: <PlusSquare className="h-4.5 w-4.5" />,
      accent: 'text-[#00e344] bg-[#00e344]/10 border-[#00e344]/25',
    },
    {
      route: '/withdrawals',
      title: t(lang, 'withdrawalsListing'),
      desc: lang === 'ar' ? 'طلبات السحب والقبول والرفض' : 'Withdrawals & approval actions',
      count: withdrawals.length,
      icon: <MinusSquare className="h-4.5 w-4.5" />,
      accent: 'text-[#f09599] bg-[#c4454b]/15 border-[#c4454b]/30',
    },
    {
      route: '/requisite',
      title: t(lang, 'requisite'),
      desc:
        lang === 'ar'
          ? 'فودافون كاش · اتصالات كاش · أورنج كاش · باينانس'
          : 'Vodafone Cash · Etisalat Cash · Orange Cash · Binance',
      count: requisitesCount,
      icon: <CreditCard className="h-4.5 w-4.5" />,
      accent: 'text-[#f09599] bg-[#b83b44]/15 border-[#c4454b]/30',
    },
    {
      route: '/messages',
      title: t(lang, 'messages'),
      desc: lang === 'ar' ? 'رسائل التأكيد وطلبات السحب الواردة' : 'Incoming alerts & withdrawal confirmations',
      count: pendingWithdrawalsCount,
      icon: <Inbox className="h-4.5 w-4.5" />,
      accent: 'text-[#f09599] bg-[#c4454b]/15 border-[#c4454b]/30',
    },
    {
      route: '/statistics',
      title: t(lang, 'statistics'),
      desc: lang === 'ar' ? 'ملخص الأرباح وحجم التداول' : 'Volume, profit & conversion metrics',
      icon: <TrendingUp className="h-4.5 w-4.5" />,
      accent: 'text-[#f3a6aa] bg-[#b83b44]/15 border-[#c4454b]/30',
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col bg-transparent">
      <div className="flex-1 overflow-y-auto scrollbar-dark">
        <div className="border-b border-[#c4454b]/20 px-4 lg:px-6 py-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#c4454b]/30 bg-gradient-to-l from-[#b83b44]/28 via-[#2c1016]/65 to-[#280e14]/60 backdrop-blur-xl px-4 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold text-white">
                {lang === 'ar'
                  ? `أهلاً بك، ${profile.displayName || currentAccount.username}`
                  : `Welcome, ${profile.displayName || currentAccount.username}`}
              </h2>
              <span className="rounded-md border border-[#c4454b]/40 bg-[#c4454b]/16 px-2 py-0.5 font-mono-num text-[11px] font-bold text-[#f09599]">
                {safePlayerId}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  currentAccount.canTrade
                    ? 'border border-[#00e344]/35 bg-[#00e344]/10 text-[#00e344]'
                    : 'border border-[#c4454b]/25 bg-[#201518]/80 text-[#c7b3b6]'
                }`}
              >
                {currentAccount.canTrade ? t(lang, 'active') : t(lang, 'paused')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3">
              <div className="text-[12px] text-[#a38f92]">{t(lang, 'balance')}</div>
              <div className="mt-1 font-mono-num text-[18px] font-bold text-[#00e344]">
                {formatNumber(currentAccount.balanceUsdt)} {currLabel}
              </div>
            </div>
            <div className="rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3">
              <div className="text-[12px] text-[#a38f92]">{t(lang, 'frozen')}</div>
              <div className="mt-1 font-mono-num text-[18px] font-bold text-[#f09599]">
                {formatNumber(currentAccount.frozenUsdt)} {currLabel}
              </div>
            </div>
            <div className="rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3">
              <div className="text-[12px] text-[#a38f92]">
                {lang === 'ar' ? 'العمليات / بانتظار الإدارة' : 'Orders / Pending'}
              </div>
              <div className="mt-1 font-mono-num text-[18px] font-bold text-white">
                {depositsCount}{' '}
                <span className="text-[12px] font-medium text-[#f09599]">
                  ({pendingDepositsCount} {lang === 'ar' ? 'معلق' : 'pending'})
                </span>
              </div>
            </div>
            <div className="rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3">
              <div className="text-[12px] text-[#a38f92]">
                {lang === 'ar' ? 'طلبات السحب والوسيلة' : 'Withdrawals & Method'}
              </div>
              <div className="mt-1 font-mono-num text-[18px] font-bold text-white">
                {withdrawals.length}{' '}
                <span className="text-[12px] font-medium text-[#f09599]">
                  · {requisitesCount} {lang === 'ar' ? 'وسيلة' : 'method'}
                </span>
              </div>
            </div>
          </div>

          {onNavigate && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {quickSections.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md hover:border-[#c4454b]/55 hover:bg-[#201518]/80 px-4 py-3 text-start transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border ${item.accent}`}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11.5px] text-[#a38f92] truncate">{item.desc}</div>
                    </div>
                  </div>
                  {item.count !== undefined && (
                    <span className="shrink-0 rounded-md border border-[#c4454b]/25 bg-[#120c0e]/85 px-2 py-0.5 font-mono-num text-[12px] font-bold text-[#e2d4d6]">
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-b border-[#c4454b]/20">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3.5">
            <div className="flex items-center gap-2.5 text-[14.5px] font-medium text-white">
              <HelpCircle className="h-[18px] w-[18px] text-[#f09599]" />
              <span>{lang === 'ar' ? 'بيانات الحساب' : 'Account info'}</span>
            </div>
            <button
              type="button"
              onClick={() => setAccountInfoOpen((o) => !o)}
              aria-label="Toggle account info"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#c4454b]/25 bg-[#201518]/75 text-[#c7b3b6] hover:text-white cursor-pointer"
            >
              {accountInfoOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {accountInfoOpen && (
            <div className="px-4 lg:px-6 pb-5 pt-1">
              <div className="flex gap-3 overflow-x-auto scrollbar-dark pb-2">
                <div className="shrink-0 min-w-[180px] rounded-[12px] border border-[#c4454b]/35 bg-[#c4454b]/[0.12] backdrop-blur-md px-4 py-3.5">
                  <div className="flex items-center gap-2 text-[12px] text-[#f09599]">
                    <span>{lang === 'ar' ? 'ID اللاعب' : 'Player ID'}</span>
                    <button
                      type="button"
                      onClick={() => copyVal(safePlayerId)}
                      className="text-[#f09599] hover:text-white cursor-pointer"
                      aria-label={t(lang, 'copy')}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1.5 font-mono-num text-[14px] font-bold text-white">
                    {safePlayerId}
                  </div>
                </div>

                <div className="shrink-0 min-w-[220px] rounded-[12px] border border-[#c4454b]/35 bg-[#c4454b]/[0.12] backdrop-blur-md px-4 py-3.5">
                  <div className="flex items-center gap-2 text-[12px] text-[#f3a6aa]">
                    <PhoneCall className="h-3 w-3 shrink-0" />
                    <span>{lang === 'ar' ? 'رقم الوكيل أو المدير' : 'Agent / Manager Number'}</span>
                    {fixedNumberForAccount && (
                      <button
                        type="button"
                        onClick={() => copyVal(fixedNumberForAccount)}
                        className="text-[#f3a6aa] hover:text-white cursor-pointer"
                        aria-label={t(lang, 'copy')}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 font-mono-num text-[14px] font-bold text-white">
                    {fixedNumberForAccount || (lang === 'ar' ? 'لم يحدد بعد' : 'Not assigned yet')}
                  </div>
                </div>

                <div className="shrink-0 min-w-[295px] rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3.5">
                  <div className="flex items-center gap-2 text-[12px] text-[#a38f92]">
                    <span>{lang === 'ar' ? 'معرف الحساب' : 'account id'}</span>
                    <button
                      type="button"
                      onClick={() => copyVal(safeUuid)}
                      className="text-[#a38f92] hover:text-white cursor-pointer"
                      aria-label={t(lang, 'copy')}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1.5 font-mono-num text-[13px] font-semibold text-white">
                    {safeUuid}
                  </div>
                </div>

                <div className="shrink-0 min-w-[165px] rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3.5">
                  <div className="text-[12px] text-[#a38f92]">{t(lang, 'balance')}</div>
                  <div className="mt-1.5 font-mono-num text-[14px] font-bold text-[#00e344]">
                    {formatNumber(currentAccount.balanceUsdt)} {currLabel}
                  </div>
                </div>

                <div className="shrink-0 min-w-[210px] rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3.5">
                  <div className="text-[12px] text-[#a38f92]">
                    {lang === 'ar' ? 'البريد الإلكتروني' : 'email'}
                  </div>
                  <div className="mt-1.5 font-mono-num text-[13px] font-semibold text-white truncate">
                    {safeEmail}
                  </div>
                </div>

                <div className="shrink-0 min-w-[130px] rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3.5">
                  <div className="text-[12px] text-[#a38f92]">
                    {lang === 'ar' ? 'نسبة العمولة' : 'commission rate'}
                  </div>
                  <div className="mt-1.5 font-mono-num text-[14px] font-semibold text-[#00e344]">
                    {currentAccount.depositFeePct ?? 3.0}%
                  </div>
                </div>

                <div className="shrink-0 min-w-[130px] rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3.5">
                  <div className="text-[12px] text-[#a38f92]">
                    {lang === 'ar' ? 'عمولة السحب' : 'withdrawal fee'}
                  </div>
                  <div className="mt-1.5 font-mono-num text-[14px] font-semibold text-[#f09599]">
                    {currentAccount.withdrawalFeePct ?? 1.8}%
                  </div>
                </div>

                <div className="shrink-0 min-w-[175px] rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md px-4 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[12px] text-[#a38f92]">2FA</div>
                    <div className="mt-1 text-[13px] font-semibold text-white">
                      {profile.twoFactorEnabled ? t(lang, 'active') : t(lang, 'paused')}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={profile.twoFactorEnabled}
                    onClick={async () => {
                      await onToggle2FA(!profile.twoFactorEnabled);
                      onNotify('success', t(lang, 'security2fa'));
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      profile.twoFactorEnabled ? 'bg-[#b83b44]' : 'bg-[#311118]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                        profile.twoFactorEnabled
                          ? 'translate-x-4.5 rtl:-translate-x-4.5'
                          : 'translate-x-1 rtl:-translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-4 lg:px-6 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-[14.5px] font-medium text-white">
              <Landmark className="h-[18px] w-[18px] text-[#f09599]" />
              <span>{lang === 'ar' ? 'سجل الرصيد والعمليات' : 'Balance history'}</span>
            </div>
            <button
              type="button"
              onClick={() => setBalanceHistoryOpen((o) => !o)}
              aria-label="Toggle balance history"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#c4454b]/25 bg-[#201518]/75 text-[#c7b3b6] hover:text-white cursor-pointer"
            >
              {balanceHistoryOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {balanceHistoryOpen && (
            <div className="space-y-3.5">
              <div className="flex flex-col items-start gap-3">
                <div className="inline-flex items-center rounded-[10px] border border-[#c4454b]/28 bg-[#280e14]/56 p-1">
                  <button
                    type="button"
                    onClick={() => setHistoryTab('deposit')}
                    className={`rounded-[7px] px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      historyTab === 'deposit' ? 'bg-[#b83b44]/85 text-white' : 'text-[#c7b3b6] hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? 'سجل العمليات' : 'Orders'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryTab('withdrawals')}
                    className={`rounded-[7px] px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      historyTab === 'withdrawals' ? 'bg-[#b83b44]/85 text-white' : 'text-[#c7b3b6] hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? 'سجل السحوبات' : 'Withdrawals'}
                  </button>
                </div>
              </div>

              <div className="rounded-[12px] border border-[#c4454b]/28 bg-[#280e14]/56 backdrop-blur-md overflow-hidden">
                {historyTab === 'deposit' ? (
                  deposits.length === 0 ? (
                    <div className="py-10 text-center text-[13.5px] text-[#a38f92]">
                      {t(lang, 'nothingFound')}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-start text-[13px]">
                        <thead className="bg-[#311118]/78 text-[12px] text-[#c7b3b6]">
                          <tr>
                            <th className="py-2.5 px-4 text-start">{t(lang, 'orderId')}</th>
                            <th className="py-2.5 px-4 text-start">{t(lang, 'bank')}</th>
                            <th className="py-2.5 px-4 text-start">{lang === 'ar' ? 'رقم الحساب' : 'Account Number'}</th>
                            <th className="py-2.5 px-4 text-start">{t(lang, 'amount')}</th>
                            <th className="py-2.5 px-4 text-start">{t(lang, 'status')}</th>
                            <th className="py-2.5 px-4 text-start">{t(lang, 'date')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#c4454b]/15">
                          {deposits.map((dep) => (
                            <tr key={dep.id} className="hover:bg-[#201518]/75">
                              <td className="py-3 px-4 font-mono-num text-white">{dep.orderId}</td>
                              <td className="py-3 px-4 text-[#e2d4d6]">{dep.bankName}</td>
                              <td className="py-3 px-4 font-mono-num text-[#f09599]">{dep.requisiteNumber}</td>
                              <td className="py-3 px-4 font-mono-num font-semibold text-[#00e344]">
                                +{formatMoney(dep.amountLocal)} {currLabel}
                              </td>
                              <td className="py-3 px-4">
                                <StatusBadge status={dep.status} lang={lang} />
                              </td>
                              <td className="py-3 px-4 font-mono-num text-[12px] text-[#a38f92]">
                                {formatDateTime(dep.createdAt, settings)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                ) : withdrawals.length === 0 ? (
                  <div className="py-10 text-center text-[13.5px] text-[#a38f92]">
                    {t(lang, 'nothingFound')}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-start text-[13px]">
                      <thead className="bg-[#311118]/78 text-[12px] text-[#c7b3b6]">
                        <tr>
                          <th className="py-2.5 px-4 text-start">{t(lang, 'orderId')}</th>
                          <th className="py-2.5 px-4 text-start">{t(lang, 'destinationMethod')}</th>
                          <th className="py-2.5 px-4 text-start">{t(lang, 'amount')}</th>
                          <th className="py-2.5 px-4 text-start">{t(lang, 'status')}</th>
                          <th className="py-2.5 px-4 text-start">{t(lang, 'date')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#c4454b]/15">
                        {withdrawals.map((wd) => (
                          <tr key={wd.id} className="hover:bg-[#201518]/75">
                            <td className="py-3 px-4 font-mono-num text-white">{wd.orderId}</td>
                            <td className="py-3 px-4 text-[#e2d4d6]">
                              <div>{wd.destinationMethod}</div>
                              <div className="text-[11.5px] font-mono-num text-[#a38f92]">{wd.requisiteNumber}</div>
                            </td>
                            <td className="py-3 px-4 font-mono-num font-semibold text-white">
                              {formatMoney(wd.amountLocal)} {currLabel}
                            </td>
                            <td className="py-3 px-4">
                              <StatusBadge status={wd.status} lang={lang} />
                            </td>
                            <td className="py-3 px-4 font-mono-num text-[12px] text-[#a38f92]">
                              {formatDateTime(wd.createdAt, settings)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <BottomBar
        lang={lang}
        page={page}
        totalPages={1}
        onPageChange={setPage}
        onRefresh={() => onNotify('success', t(lang, 'refresh'))}
      />
    </div>
  );
}
