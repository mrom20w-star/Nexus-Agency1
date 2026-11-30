import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Copy, CreditCard, Save, Search, Wallet } from 'lucide-react';
import { DetailDrawer } from '../components/DetailDrawer';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { StatusBadge } from '../components/StatusBadge';
import { t } from '../i18n';
import {
  ALLOWED_PAYMENT_METHODS,
  AllowedPaymentMethod,
  AccountDesk,
  AppSettings,
  Requisite,
} from '../types';
import { formatMoney } from '../utils/format';

function getWalletPlaceholder(method: AllowedPaymentMethod, lang: 'ar' | 'en'): string {
  if (method === 'باينانس') {
    return lang === 'ar'
      ? 'أدخل معرف باينانس (Binance Pay ID / TRC-20)'
      : 'Enter Binance Pay ID / TRC-20';
  }
  if (method === 'اتصالات كاش') {
    return lang === 'ar'
      ? 'أدخل رقم محفظة اتصالات كاش (مثال: 011xxxxxxxx)'
      : 'Enter Etisalat Cash number (e.g. 011xxxxxxxx)';
  }
  if (method === 'أورنج كاش') {
    return lang === 'ar'
      ? 'أدخل رقم محفظة أورنج كاش (مثال: 012xxxxxxxx)'
      : 'Enter Orange Cash number (e.g. 012xxxxxxxx)';
  }
  return lang === 'ar'
    ? 'أدخل رقم محفظة فودافون كاش (مثال: 010xxxxxxxx)'
    : 'Enter Vodafone Cash number (e.g. 010xxxxxxxx)';
}

function getWalletSubtitle(method: AllowedPaymentMethod, lang: 'ar' | 'en'): string {
  if (method === 'باينانس') return lang === 'ar' ? 'Binance Pay / TRC-20' : 'Binance Pay / TRC-20';
  if (method === 'اتصالات كاش') return lang === 'ar' ? 'محفظة 011' : '011 Wallet';
  if (method === 'أورنج كاش') return lang === 'ar' ? 'محفظة 012' : '012 Wallet';
  return lang === 'ar' ? 'محفظة 010' : '010 Wallet';
}

export function RequisitesPage({
  requisites,
  currentAccount,
  settings,
  onSaveAgentNumber,
  onNotify,
}: {
  requisites: Requisite[];
  currentAccount: AccountDesk;
  settings: AppSettings;
  onSaveAgentNumber: (payload: {
    number: string;
    method: AllowedPaymentMethod;
  }) => Promise<{ ok: boolean; error?: string }>;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message?: string) => void;
}) {
  const lang = settings.lang;
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<AllowedPaymentMethod>(() => {
    const candidate = currentAccount.fixedDepositMethod as AllowedPaymentMethod | undefined;
    return candidate && ALLOWED_PAYMENT_METHODS.includes(candidate) ? candidate : 'فودافون كاش';
  });
  const [walletInput, setWalletInput] = useState(
    () => (currentAccount.fixedDepositNumber || '').trim()
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const candidate = currentAccount.fixedDepositMethod as AllowedPaymentMethod | undefined;
    if (candidate && ALLOWED_PAYMENT_METHODS.includes(candidate)) {
      setSelectedMethod(candidate);
    }
  }, [currentAccount.fixedDepositMethod]);

  useEffect(() => {
    setWalletInput((currentAccount.fixedDepositNumber || '').trim());
  }, [currentAccount.fixedDepositNumber]);

  const savedNumber = (currentAccount.fixedDepositNumber || '').trim();
  const savedMethod = (currentAccount.fixedDepositMethod || '').trim();

  const accountRequisites = useMemo(() => {
    const matched = requisites.filter((r) => r.accountId === currentAccount.account_id);
    if (matched.length > 0) return matched;
    if (!savedNumber) return [];
    const methodName = savedMethod || 'فودافون كاش';
    const synthesized: Requisite = {
      id: `req_${currentAccount.account_id}`,
      accountId: currentAccount.account_id,
      bankName: methodName,
      ownerName: currentAccount.username,
      accountNumber: savedNumber,
      type: methodName === 'باينانس' ? 'instapay' : 'wallet',
      minOrder: 100,
      maxOrder: 30000,
      dailyLimit: 150000,
      dailyUsed: 0,
      bidRate: currentAccount.depositFeePct,
      active: true,
    };
    return [synthesized];
  }, [
    requisites,
    currentAccount.account_id,
    currentAccount.username,
    currentAccount.depositFeePct,
    savedNumber,
    savedMethod,
  ]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accountRequisites.filter((r) => {
      if (q) {
        return (
          r.bankName.toLowerCase().includes(q) ||
          r.ownerName.toLowerCase().includes(q) ||
          r.accountNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accountRequisites, search]);

  const selected = useMemo(
    () => accountRequisites.find((r) => r.id === selectedId) ?? null,
    [accountRequisites, selectedId]
  );

  const copyNum = async (num: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(num);
      onNotify('success', t(lang, 'copied'), num);
    } catch {
      onNotify('error', t(lang, 'copyFailed'));
    }
  };

  const handleSaveWallet = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = walletInput.trim();
    if (!clean) {
      onNotify(
        'error',
        lang === 'ar'
          ? `أدخل رقم ${selectedMethod} أولاً`
          : `Enter your ${selectedMethod} number first`
      );
      return;
    }
    setSaving(true);
    try {
      const res = await onSaveAgentNumber({
        number: clean,
        method: selectedMethod,
      });
      if (res.ok) {
        onNotify(
          'success',
          lang === 'ar' ? 'تم حفظ وسيلة الدفع بنجاح' : 'Payment wallet saved',
          `${selectedMethod}: ${clean}`
        );
      } else {
        onNotify(
          'error',
          res.error || (lang === 'ar' ? 'تعذر حفظ وسيلة الدفع' : 'Failed to save wallet')
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="hpay-toolbar flex flex-wrap items-center justify-between gap-3 border-b border-[#c4454b]/26 bg-[#280e14]/58 backdrop-blur-md px-4 lg:px-6 py-3 shrink-0">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 text-[#a38f92]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث باسم المحفظة أو الرقم...'
                : 'Search wallet name or number...'
            }
            className="h-9 w-full rounded-[10px] border border-[#c4454b]/25 bg-[#120c0e]/85 ps-9 pe-3 text-[13px] text-white placeholder:text-[#a38f92] outline-none focus:border-[#d15b62]"
          />
        </div>

        {savedNumber ? (
          <div className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[#00e344]/35 bg-[#00e344]/10 px-3.5 text-[12px] text-[#00e344] whitespace-nowrap">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span className="font-semibold">{savedMethod || 'فودافون كاش'}:</span>
            <span className="font-mono-num font-bold text-white">{savedNumber}</span>
            <button
              type="button"
              onClick={(e) => copyNum(savedNumber, e)}
              className="text-[#f09599] hover:text-white cursor-pointer"
              aria-label={t(lang, 'copy')}
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#c4454b]/30 bg-[#201518]/80 px-3.5 text-[12px] font-semibold text-[#f3a6aa] whitespace-nowrap">
            <Wallet className="h-3.5 w-3.5 text-[#f09599]" />
            <span>
              {lang === 'ar'
                ? 'فودافون كاش · اتصالات كاش · أورنج كاش · باينانس'
                : 'Vodafone · Etisalat · Orange · Binance'}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-dark p-4 lg:p-6 space-y-4">
        <form
          onSubmit={handleSaveWallet}
          className="rounded-[14px] border border-[#c4454b]/35 bg-gradient-to-l from-[#b83b44]/22 via-[#280e14]/72 to-[#201518]/75 backdrop-blur-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[#c4454b]/40 bg-[#b83b44]/22 text-[#f09599]">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-[15px] font-bold text-white">
                  {lang === 'ar' ? 'إضافة أو تعديل وسيلة الدفع' : 'Set or Update Payment Wallet'}
                </h2>
                <p className="text-[12px] text-[#c7b3b6]">
                  {lang === 'ar'
                    ? 'اختر محفظتك (فودافون كاش، اتصالات كاش، أورنج كاش، باينانس) وأدخل الرقم للحفظ'
                    : 'Choose one wallet (Vodafone Cash, Etisalat Cash, Orange Cash, or Binance) and save your number'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ALLOWED_PAYMENT_METHODS.map((method) => {
              const active = selectedMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setSelectedMethod(method)}
                  className={`flex flex-col items-start rounded-[11px] border px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                    active
                      ? 'border-[#d15b62] bg-[#b83b44]/30 text-white'
                      : 'border-[#c4454b]/22 bg-[#120c0e]/75 text-[#c7b3b6] hover:border-[#c4454b]/45 hover:text-white'
                  }`}
                >
                  <span className="text-[13px] font-bold">{method}</span>
                  <span className="text-[11px] text-[#a38f92] mt-0.5">
                    {getWalletSubtitle(method, lang)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1">
              <label className="sr-only" htmlFor="requisite-wallet-input">
                {selectedMethod}
              </label>
              <input
                id="requisite-wallet-input"
                type="text"
                value={walletInput}
                onChange={(e) => setWalletInput(e.target.value)}
                placeholder={getWalletPlaceholder(selectedMethod, lang)}
                className="h-10.5 w-full rounded-[10px] border border-[#c4454b]/30 bg-[#120c0e]/85 px-3.5 text-[14px] font-mono-num font-semibold text-white placeholder:text-[#8f7b7e] outline-none focus:border-[#d15b62]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10.5 items-center justify-center gap-2 rounded-[10px] border border-[#f29b9f]/25 bg-[#b83b44]/90 hover:bg-[#c94a53] disabled:opacity-60 px-5 text-[13.5px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? lang === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : lang === 'ar'
                  ? 'حفظ المحفظة'
                  : 'Save Wallet'}
              </span>
            </button>
          </div>
        </form>

        {filtered.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center gap-3 rounded-[14px] border border-[#c4454b]/22 bg-[#201518]/55 px-6 text-center text-[#a38f92]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c4454b]/30 bg-[#c4454b]/12 text-[#f09599]">
              <Wallet className="h-5 w-5" />
            </span>
            <p className="text-[14px] font-semibold text-white">
              {search.trim()
                ? t(lang, 'nothingFound')
                : lang === 'ar'
                ? 'لم تتم إضافة رقم محفظة بعد'
                : 'No wallet number saved yet'}
            </p>
            {!search.trim() && (
              <p className="max-w-md text-[12.5px] text-[#c7b3b6]">
                {lang === 'ar'
                  ? 'اختر فودافون كاش أو اتصالات كاش أو أورنج كاش أو باينانس في الأعلى وأدخل الرقم لحفظه.'
                  : 'Select Vodafone Cash, Etisalat Cash, Orange Cash, or Binance above and enter your number to save.'}
              </p>
            )}
          </div>
        ) : (
          <div
            className={`grid gap-4 ${
              settings.compactCards
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
            }`}
          >
            {filtered.map((req) => {
              const pct = Math.min(100, Math.round((req.dailyUsed / Math.max(1, req.dailyLimit)) * 100));
              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedId(req.id)}
                  className={`rounded-[12px] border backdrop-blur-md transition-colors cursor-pointer ${
                    settings.compactCards ? 'p-3.5' : 'p-4'
                  } ${
                    req.id === selectedId
                      ? 'border-[#d15b62] bg-[#241317]/85'
                      : 'border-[#c4454b]/26 bg-[#280e14]/56 hover:border-[#c4454b]/48 hover:bg-[#311118]/68'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#c4454b]/35 bg-[#c4454b]/15 text-[#f09599]">
                        {req.bankName === 'باينانس' ? (
                          <CreditCard className="h-4 w-4" />
                        ) : (
                          <Wallet className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-white truncate">{req.bankName}</div>
                        <div className="text-[12px] text-[#a38f92] truncate">{req.ownerName}</div>
                      </div>
                    </div>
                    <StatusBadge
                      status={req.active ? 'active' : 'inactive'}
                      lang={lang}
                      label={req.active ? t(lang, 'active') : t(lang, 'paused')}
                    />
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg border border-[#c4454b]/20 bg-[#201518]/75 px-3 py-2">
                    <span className="font-mono-num text-[13px] font-medium text-white truncate">
                      {req.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => copyNum(req.accountNumber, e)}
                      className="text-[#c7b3b6] hover:text-white shrink-0 cursor-pointer"
                      aria-label={t(lang, 'copy')}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-[11.5px]">
                    <div>
                      <div className="text-[#a38f92]">{t(lang, 'minOrder')}</div>
                      <div className="font-mono-num text-white mt-0.5">{formatMoney(req.minOrder)}</div>
                    </div>
                    <div>
                      <div className="text-[#a38f92]">{t(lang, 'maxOrder')}</div>
                      <div className="font-mono-num text-white mt-0.5">{formatMoney(req.maxOrder)}</div>
                    </div>
                    <div>
                      <div className="text-[#a38f92]">{t(lang, 'bidRate')}</div>
                      <div className="font-mono-num text-[#f09599] font-semibold mt-0.5">{req.bidRate}%</div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#c4454b]/18">
                    <div className="flex items-center justify-between text-[11.5px] mb-1.5">
                      <span className="text-[#a38f92]">{t(lang, 'dailyLimit')}</span>
                      <span className="font-mono-num text-[#c7b3b6]">
                        {formatMoney(req.dailyUsed)} / {formatMoney(req.dailyLimit)} {currentAccount.currency}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#280e14] overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full ${
                          pct > 85 ? 'bg-[#e35d6a]' : pct > 60 ? 'bg-[#f4c20d]' : 'bg-[#b83b44]'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <DetailDrawer
        open={Boolean(selected)}
        lang={lang}
        section={t(lang, 'requisite')}
        title={selected?.bankName ?? ''}
        status={selected ? (selected.active ? 'active' : 'inactive') : undefined}
        copyText={selected?.accountNumber}
        skipConfirm={settings.skipConfirm}
        onCopySuccess={() => onNotify('success', t(lang, 'copied'))}
        onClose={() => setSelectedId(null)}
        actions={[]}
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-col items-center rounded-[12px] border border-[#c4454b]/22 bg-[#201518]/70 p-4 gap-2">
              <QrCodeSvg value={`req:${selected.id}:${selected.accountNumber}`} size={124} />
              <span className="text-[11.5px] font-mono-num text-[#a38f92]">{selected.id}</span>
            </div>

            <div className="rounded-[12px] border border-[#c4454b]/22 bg-[#201518]/70 p-4 space-y-3 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#a38f92]">{lang === 'ar' ? 'وسيلة الدفع' : 'Payment Method'}</span>
                <span className="font-semibold text-white">{selected.bankName}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#a38f92]">{t(lang, 'ownerName')}</span>
                <span className="text-white">{selected.ownerName}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#a38f92]">
                  {selected.bankName === 'باينانس'
                    ? lang === 'ar'
                      ? 'معرف باينانس'
                      : 'Binance Pay ID'
                    : t(lang, 'accountNumber')}
                </span>
                <button
                  type="button"
                  onClick={() => copyNum(selected.accountNumber)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#c4454b]/28 bg-[#280e14]/80 px-2.5 py-1 text-[12.5px] font-mono-num font-bold text-white hover:bg-[#311118] cursor-pointer"
                >
                  <span>{selected.accountNumber}</span>
                  <Copy className="h-3 w-3 text-[#c7b3b6]" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 rounded-[12px] border border-[#c4454b]/22 bg-[#201518]/70 p-3.5 text-[12px]">
              <div>
                <div className="text-[#a38f92]">{t(lang, 'minOrder')}</div>
                <div className="font-mono-num font-semibold text-white mt-0.5">
                  {formatMoney(selected.minOrder)}
                </div>
              </div>
              <div>
                <div className="text-[#a38f92]">{t(lang, 'maxOrder')}</div>
                <div className="font-mono-num font-semibold text-white mt-0.5">
                  {formatMoney(selected.maxOrder)}
                </div>
              </div>
              <div>
                <div className="text-[#a38f92]">{t(lang, 'dailyLimit')}</div>
                <div className="font-mono-num font-semibold text-white mt-0.5">
                  {formatMoney(selected.dailyLimit)}
                </div>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
