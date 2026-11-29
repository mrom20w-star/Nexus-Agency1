import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  LogOut,
  Monitor,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { HostapayLogo } from '../components/HpayIcons';
import {
  deleteAccessRequest,
  getDeveloperConsoleStatus,
  revokeAllApprovedRequests,
  setAccessRequestDecision,
  setupOrUpdateDeveloperPassword,
  subscribeAllAccessRequests,
  verifyDeveloperConsolePassword,
} from '../firebase/client';
import { AppSettings, DeveloperAccessRequest, PlatformConfig, ToastMessage } from '../types';
import { formatDateTime } from '../utils/format';

const DEV_SETTINGS: AppSettings = {
  lang: 'ar',
  tzOffset: 2,
  dateFormat: 'DD.MM.YYYY',
  clockFormat: '24h',
  notificationPosition: 'bottom-right',
};

const DEV_CONSOLE_SESSION_KEY = 'nexus_dev_index_console_authed';

function loadDevConsoleSession(): boolean {
  try {
    return sessionStorage.getItem(DEV_CONSOLE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function persistDevConsoleSession(val: boolean): void {
  try {
    if (val) {
      sessionStorage.setItem(DEV_CONSOLE_SESSION_KEY, '1');
    } else {
      sessionStorage.removeItem(DEV_CONSOLE_SESSION_KEY);
    }
  } catch {
    // ignore storage error
  }
}

export interface DeveloperWaitGateProps {
  config: PlatformConfig;
  request: DeveloperAccessRequest | null;
  shortCode: string;
  deviceLabel: string;
  loading: boolean;
  onRequestAgain: () => Promise<void>;
}

export function DeveloperWaitGate({
  config,
  request,
  shortCode,
  deviceLabel,
  loading,
  onRequestAgain,
}: DeveloperWaitGateProps) {
  const [resending, setResending] = useState(false);
  const status = request?.status ?? 'pending';
  const isRejected = status === 'rejected';

  return (
    <div
      dir="rtl"
      className="min-h-dvh w-full bg-[#0f0b0c] bg-[radial-gradient(ellipse_at_top,_rgba(196,69,75,0.26),transparent_62%),radial-gradient(ellipse_at_bottom_left,_rgba(184,59,68,0.14),transparent_55%)] flex items-center justify-center p-4 text-white"
    >
      <div className="w-full max-w-[460px] rounded-[22px] border border-[#c4454b]/28 bg-[#1a1013]/72 backdrop-blur-xl p-7 shadow-[0_28px_80px_rgba(0,0,0,0.65)] space-y-6">
        <div className="flex items-center justify-between gap-2">
          <HostapayLogo
            platformName={config.platformName || 'Nexus Agency'}
            countryCode={config.countryCode || 'EG'}
          />
          <span
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border whitespace-nowrap ${
              isRejected
                ? 'border-[#e35d6a]/45 bg-[#e35d6a]/15 text-[#fda4af]'
                : 'border-[#c4454b]/40 bg-[#c4454b]/18 text-[#f09599]'
            }`}
          >
            {isRejected ? 'مرفوض من المطور' : 'بانتظار الموافقة'}
          </span>
        </div>

        <div className="flex flex-col items-center text-center space-y-3 py-2">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border shadow-lg ${
              isRejected
                ? 'border-[#e35d6a]/40 bg-[#e35d6a]/15 text-[#f28b94]'
                : 'border-[#c4454b]/40 bg-[#c4454b]/18 text-[#f09599]'
            }`}
          >
            {loading ? (
              <RefreshCw className="h-7 w-7 animate-spin" />
            ) : isRejected ? (
              <ShieldAlert className="h-8 w-8" />
            ) : (
              <Lock className="h-8 w-8" />
            )}
          </div>

          <h1 className="text-[22px] font-bold text-white tracking-tight">
            يجب موافقة من المطور
          </h1>

          <p className="text-[13.5px] text-[#d5c2c5] leading-relaxed max-w-sm">
            {isRejected
              ? 'تم رفض طلب دخولك إلى لوحة التحكم أو إنهاء الجلسة من المطور عبر بوابة index.php.'
              : 'تم إرسال طلب دخولك إلى لوحة التحكم بنجاح. بمجرد موافقة المطور من بوابة index.php سيفتح معك النظام تلقائياً في نفس اللحظة.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#c4454b]/22 bg-[#12090b]/70 p-4 space-y-2.5 text-[12.5px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a38f92]">كود الطلب:</span>
            <span className="font-mono-num font-bold text-[#f09599] bg-[#c4454b]/15 border border-[#c4454b]/30 px-2.5 py-0.5 rounded-md">
              {request?.shortCode || shortCode}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a38f92]">الجهاز:</span>
            <span className="text-[#f2e9ea] truncate max-w-[230px]" dir="ltr">
              {request?.deviceLabel || deviceLabel}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a38f92]">الحالة المباشرة:</span>
            <span className="flex items-center gap-1.5 font-semibold">
              {isRejected ? (
                <>
                  <XCircle className="h-3.5 w-3.5 text-[#f28b94]" />
                  <span className="text-[#f28b94]">تم الرفض</span>
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5 text-[#f09599] animate-pulse" />
                  <span className="text-[#f09599]">جاري انتظار موافقة المطور...</span>
                </>
              )}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={resending}
          onClick={async () => {
            setResending(true);
            try {
              await onRequestAgain();
            } finally {
              setResending(false);
            }
          }}
          className="w-full rounded-[11px] border border-[#f29b9f]/25 bg-[#b83b44]/85 hover:bg-[#c94a53]/90 py-2.5 px-4 text-[13.5px] font-semibold text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
          <span>{isRejected ? 'طلب موافقة جديدة من المطور' : 'تحديث حالة الموافقة'}</span>
        </button>

        <div className="pt-2 border-t border-[#c4454b]/18 flex items-center justify-between text-[11.5px] text-[#a38f92]">
          <span>بوابة الحماية المباشرة</span>
          <a
            href="./index.php"
            className="text-[#f09599] hover:text-white underline underline-offset-4 transition-colors font-mono-num"
          >
            index.php
          </a>
        </div>
      </div>
    </div>
  );
}

export interface DeveloperIndexConsoleProps {
  config: PlatformConfig;
  onNotify: (type: ToastMessage['type'], title: string, message?: string) => void;
}

export function DeveloperIndexConsole({ config, onNotify }: DeveloperIndexConsoleProps) {
  const [authed, setAuthed] = useState<boolean>(() => loadDevConsoleSession());
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [passInput, setPassInput] = useState('');
  const [passConfirm, setPassConfirm] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [requests, setRequests] = useState<DeveloperAccessRequest[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);

  // Change Developer Password panel
  const [showPassPanel, setShowPassPanel] = useState(false);
  const [curPassForChange, setCurPassForChange] = useState('');
  const [newPassForChange, setNewPassForChange] = useState('');
  const [savingNewPass, setSavingNewPass] = useState(false);

  useEffect(() => {
    let active = true;
    getDeveloperConsoleStatus()
      .then((res) => {
        if (!active) return;
        setNeedsSetup(res.needsSetup);
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authed) return;
    const unsub = subscribeAllAccessRequests((items) => {
      setRequests(items);
    });
    return () => unsub();
  }, [authed]);

  const pendingList = useMemo(() => requests.filter((r) => r.status === 'pending'), [requests]);
  const approvedList = useMemo(() => requests.filter((r) => r.status === 'approved'), [requests]);
  const rejectedList = useMemo(() => requests.filter((r) => r.status === 'rejected'), [requests]);

  const handleDecision = async (req: DeveloperAccessRequest, status: 'approved' | 'rejected' | 'pending') => {
    setBusyId(req.id);
    try {
      const res = await setAccessRequestDecision(req.id, status);
      if (!res.ok) {
        onNotify('error', 'تعذر تنفيذ القرار', res.error);
        return;
      }
      if (status === 'approved') {
        onNotify('success', 'تمت الموافقة بنجاح', `سيدخل الجهاز (${req.shortCode}) الآن فوراً`);
      } else if (status === 'rejected') {
        onNotify('warning', 'تم الرفض والإخراج الفوري', `تم إغلاق الداشبورد عن (${req.shortCode}) في نفس اللحظة`);
      } else {
        onNotify('success', 'تمت إعادة الطلب للانتظار', req.shortCode);
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!authed) {
    return (
      <div
        dir="rtl"
        className="min-h-dvh w-full bg-[#0f0b0c] bg-[radial-gradient(ellipse_at_top,_rgba(196,69,75,0.25),transparent_62%),radial-gradient(ellipse_at_bottom_left,_rgba(184,59,68,0.14),transparent_55%)] flex items-center justify-center p-4 text-white"
      >
        <div className="w-full max-w-[440px] rounded-[20px] border border-[#c4454b]/28 bg-[#1a1013]/72 backdrop-blur-xl p-7 shadow-[0_28px_70px_rgba(0,0,0,0.65)] space-y-6">
          <div className="flex items-center justify-between gap-2">
            <HostapayLogo
              platformName={config.platformName || 'Nexus Agency'}
              countryCode={config.countryCode || 'EG'}
            />
            <span className="rounded-lg border border-[#c4454b]/35 bg-[#c4454b]/18 px-2.5 py-1 text-[11px] font-bold font-mono-num text-[#f09599]">
              index.php
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-[20px] font-bold text-white flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c4454b]/18 text-[#f09599] border border-[#c4454b]/35">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span>{needsSetup ? 'تفعيل بوابة المطور (index.php)' : 'بوابة موافقة المطور — index.php'}</span>
            </h1>
            <p className="text-[13px] text-[#c7b3b6] leading-relaxed">
              {needsSetup
                ? 'عيّن كلمة مرور المطور للتحكم في طلبات الدخول إلى الداشبورد والموافقة أو الرفض الفوري.'
                : 'أدخل كلمة مرور المطور (أو كلمة مرور لوحة الإدارة) لإدارة طلبات دخول الداشبورد لايف.'}
            </p>
          </div>

          {authError && (
            <div className="rounded-[12px] border border-[#e35d6a]/45 bg-[#e35d6a]/15 px-3.5 py-2.5 text-[12.5px] text-[#f28b94]">
              {authError}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setAuthError(null);
              const clean = passInput.trim();
              if (!clean) {
                setAuthError('أدخل كلمة مرور المطور');
                return;
              }
              if (needsSetup) {
                if (clean.length < 6) {
                  setAuthError('يجب أن لا تقل كلمة المرور عن 6 أحرف');
                  return;
                }
                if (clean !== passConfirm.trim()) {
                  setAuthError('كلمتا المرور غير متطابقتين');
                  return;
                }
                setSubmittingAuth(true);
                try {
                  const res = await setupOrUpdateDeveloperPassword(clean);
                  if (!res.ok) {
                    setAuthError(res.error || 'تعذر تفعيل كلمة المرور');
                    return;
                  }
                  persistDevConsoleSession(true);
                  setAuthed(true);
                  setPassInput('');
                  setPassConfirm('');
                  onNotify('success', 'تم تفعيل بوابة index.php بنجاح');
                } finally {
                  setSubmittingAuth(false);
                }
                return;
              }

              setSubmittingAuth(true);
              try {
                const res = await verifyDeveloperConsolePassword(clean);
                if (!res.ok) {
                  setAuthError(res.error || 'كلمة مرور المطور غير صحيحة');
                  return;
                }
                persistDevConsoleSession(true);
                setAuthed(true);
                setPassInput('');
              } finally {
                setSubmittingAuth(false);
              }
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[#e2d4d6] block">
                {needsSetup ? 'كلمة مرور المطور الجديدة' : 'كلمة مرور المطور'}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 h-4 w-4 text-[#a38f92]" />
                <input
                  type="password"
                  required
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="w-full rounded-[11px] border border-[#c4454b]/22 bg-[#12090b]/70 backdrop-blur-md ps-10 pe-3 py-2.5 text-[14px] text-white outline-none focus:border-[#d15b62] transition-colors"
                />
              </div>
            </div>

            {needsSetup && (
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[#e2d4d6] block">
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 h-4 w-4 text-[#a38f92]" />
                  <input
                    type="password"
                    required
                    value={passConfirm}
                    onChange={(e) => setPassConfirm(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور"
                    className="w-full rounded-[11px] border border-[#c4454b]/22 bg-[#12090b]/70 backdrop-blur-md ps-10 pe-3 py-2.5 text-[14px] text-white outline-none focus:border-[#d15b62] transition-colors"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submittingAuth || checkingStatus}
              className="w-full rounded-[11px] border border-[#f29b9f]/25 bg-[#b83b44]/85 hover:bg-[#c94a53]/90 py-3 text-[14px] font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {checkingStatus
                ? 'جاري الاتصال بقاعدة البيانات...'
                : submittingAuth
                ? 'جاري التحقق...'
                : needsSetup
                ? 'حفظ كلمة المرور وفتح index.php'
                : 'دخول بوابة المطور (index.php)'}
            </button>
          </form>

          <div className="pt-2 border-t border-[#c4454b]/18 flex items-center justify-between text-[11.5px] text-[#a38f92]">
            <span>العودة إلى صفحة الداشبورد</span>
            <a href="./" className="text-[#f09599] hover:text-white underline underline-offset-4">
              فتح الداشبورد
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="min-h-dvh w-full bg-[#0f0b0c] bg-[radial-gradient(ellipse_at_top,_rgba(196,69,75,0.22),transparent_62%),radial-gradient(ellipse_at_bottom_left,_rgba(184,59,68,0.12),transparent_55%)] text-white p-4 sm:p-6"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="rounded-2xl border border-[#c4454b]/25 bg-[#1a1013]/72 backdrop-blur-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-3.5">
            <HostapayLogo
              platformName={config.platformName || 'Nexus Agency'}
              countryCode={config.countryCode || 'EG'}
            />
            <div className="h-8 w-px bg-[#c4454b]/25 hidden sm:block" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[17px] font-bold text-white">بوابة موافقة المطور</h1>
                <span className="rounded-md border border-[#c4454b]/40 bg-[#c4454b]/18 px-2 py-0.5 text-[11px] font-mono-num font-bold text-[#f09599]">
                  index.php
                </span>
              </div>
              <p className="text-[12px] text-[#c7b3b6]">
                التحكم الفوري في دخول أو طرد أي شخص يحاول فتح لوحة التحكم في نفس اللحظة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="./"
              className="rounded-xl border border-[#c4454b]/35 bg-[#280e14]/80 hover:bg-[#3a151e] px-3.5 py-2 text-[12.5px] font-semibold text-[#f8d0d3] transition-colors flex items-center gap-1.5"
            >
              <Monitor className="h-4 w-4 text-[#f09599]" />
              <span>فتح الداشبورد</span>
            </a>

            <button
              type="button"
              onClick={() => setShowPassPanel((v) => !v)}
              className="rounded-xl border border-[#c4454b]/30 bg-[#12090b]/70 hover:bg-[#231015] px-3.5 py-2 text-[12.5px] font-semibold text-[#e2d4d6] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="h-4 w-4 text-[#f09599]" />
              <span>كلمة مرور المطور</span>
            </button>

            <button
              type="button"
              disabled={revokingAll || approvedList.length === 0}
              onClick={async () => {
                setRevokingAll(true);
                try {
                  const res = await revokeAllApprovedRequests();
                  if (res.ok) {
                    onNotify('warning', 'تم إخراج جميع الجلسات المصرح لها', `عدد الأجهزة: ${res.count}`);
                  }
                } finally {
                  setRevokingAll(false);
                }
              }}
              className="rounded-xl border border-[#e35d6a]/40 bg-[#e35d6a]/15 hover:bg-[#e35d6a]/25 disabled:opacity-45 px-3.5 py-2 text-[12.5px] font-semibold text-[#fda4af] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
              <span>رفض وإخراج الكل الآن</span>
            </button>

            <button
              type="button"
              onClick={() => {
                persistDevConsoleSession(false);
                setAuthed(false);
              }}
              className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-[12.5px] font-semibold text-[#c7b3b6] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج</span>
            </button>
          </div>
        </header>

        {/* Change Developer Password Drawer */}
        {showPassPanel && (
          <div className="rounded-2xl border border-[#c4454b]/30 bg-[#1a1013]/80 backdrop-blur-xl p-5 space-y-3">
            <div className="text-[14px] font-bold text-white flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#f09599]" />
              <span>تعيين / تغيير كلمة مرور بوابة المطور (index.php)</span>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="password"
                value={curPassForChange}
                onChange={(e) => setCurPassForChange(e.target.value)}
                placeholder="كلمة المرور الحالية"
                className="rounded-xl border border-[#c4454b]/25 bg-[#12090b]/80 px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#d15b62]"
              />
              <input
                type="password"
                value={newPassForChange}
                onChange={(e) => setNewPassForChange(e.target.value)}
                placeholder="كلمة مرور المطور الجديدة (6+ أحرف)"
                className="rounded-xl border border-[#c4454b]/25 bg-[#12090b]/80 px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#d15b62]"
              />
              <button
                type="button"
                disabled={savingNewPass}
                onClick={async () => {
                  setSavingNewPass(true);
                  try {
                    const r = await setupOrUpdateDeveloperPassword(newPassForChange, curPassForChange);
                    if (!r.ok) {
                      onNotify('error', 'فشل التحديث', r.error);
                      return;
                    }
                    setCurPassForChange('');
                    setNewPassForChange('');
                    setShowPassPanel(false);
                    onNotify('success', 'تم تحديث كلمة مرور المطور بنجاح');
                  } finally {
                    setSavingNewPass(false);
                  }
                }}
                className="rounded-xl border border-[#f29b9f]/25 bg-[#b83b44]/85 hover:bg-[#c94a53]/90 px-4 py-2.5 text-[13px] font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {savingNewPass ? 'جاري الحفظ...' : 'حفظ كلمة المرور الجديدة'}
              </button>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#c4454b]/25 bg-[#1a1013]/70 backdrop-blur-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[12px] text-[#c7b3b6]">طلبات بانتظار موافقتك</div>
              <div className="text-[26px] font-bold font-mono-num text-[#f09599] mt-0.5">
                {pendingList.length}
              </div>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c4454b]/18 border border-[#c4454b]/30 text-[#f09599]">
              <Clock className="h-5 w-5" />
            </span>
          </div>

          <div className="rounded-2xl border border-[#00e344]/25 bg-[#1a1013]/70 backdrop-blur-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[12px] text-[#c7b3b6]">داخل الداشبورد حالياً (موافق عليهم)</div>
              <div className="text-[26px] font-bold font-mono-num text-[#00e344] mt-0.5">
                {approvedList.length}
              </div>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00e344]/15 border border-[#00e344]/30 text-[#00e344]">
              <UserCheck className="h-5 w-5" />
            </span>
          </div>

          <div className="rounded-2xl border border-[#e35d6a]/25 bg-[#1a1013]/70 backdrop-blur-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[12px] text-[#c7b3b6]">طلبات مرفوضة / مطرودة</div>
              <div className="text-[26px] font-bold font-mono-num text-[#fda4af] mt-0.5">
                {rejectedList.length}
              </div>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e35d6a]/15 border border-[#e35d6a]/30 text-[#fda4af]">
              <ShieldAlert className="h-5 w-5" />
            </span>
          </div>
        </div>

        {/* Section 1: Pending Requests */}
        <section className="rounded-2xl border border-[#c4454b]/28 bg-[#1a1013]/72 backdrop-blur-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-[#f09599]" />
              <span>طلبات دخول جديدة بانتظار موافقة المطور ({pendingList.length})</span>
            </h2>
            <span className="text-[11.5px] text-[#00e344] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#00e344] animate-pulse" />
              <span>مزامنة لحظية مباشرة</span>
            </span>
          </div>

          {pendingList.length === 0 ? (
            <div className="rounded-xl border border-white/8 bg-[#12090b]/55 p-6 text-center text-[13px] text-[#a38f92]">
              لا توجد طلبات دخول معلقة حالياً — بمجرد فتح أي شخص للداشبورد سيظهر طلبه هنا فوراً.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#c4454b]/30 bg-[#12090b]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num font-bold text-[#f09599] bg-[#c4454b]/18 border border-[#c4454b]/35 px-2.5 py-0.5 rounded-md text-[12px]">
                        {item.shortCode}
                      </span>
                      <span className="text-[14px] font-semibold text-white" dir="ltr">
                        {item.deviceLabel}
                      </span>
                      <span className="rounded-md bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                        ينتظر الموافقة
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#a38f92] flex flex-wrap items-center gap-3">
                      <span>وقت الطلب: {formatDateTime(item.requestedAt, DEV_SETTINGS)}</span>
                      <span>آخر نشاط: {formatDateTime(item.lastSeenAt, DEV_SETTINGS)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDecision(item, 'approved')}
                      className="rounded-xl border border-[#00e344]/35 bg-[#00e344]/20 hover:bg-[#00e344]/30 px-4 py-2 text-[13px] font-bold text-[#00e344] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>موافقة ودخول</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDecision(item, 'rejected')}
                      className="rounded-xl border border-[#e35d6a]/40 bg-[#e35d6a]/18 hover:bg-[#e35d6a]/30 px-4 py-2 text-[13px] font-bold text-[#fda4af] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>رفض</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Currently Approved Devices (Instant Kick) */}
        <section className="rounded-2xl border border-[#00e344]/25 bg-[#1a1013]/72 backdrop-blur-xl p-5 space-y-4">
          <h2 className="text-[16px] font-bold text-white flex items-center gap-2">
            <UserCheck className="h-4.5 w-4.5 text-[#00e344]" />
            <span>الأجهزة المصرح لها داخل الداشبورد حالياً ({approvedList.length})</span>
          </h2>

          {approvedList.length === 0 ? (
            <div className="rounded-xl border border-white/8 bg-[#12090b]/55 p-6 text-center text-[13px] text-[#a38f92]">
              لا يوجد أي جهاز مصرح له بالدخول حالياً.
            </div>
          ) : (
            <div className="space-y-3">
              {approvedList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#00e344]/25 bg-[#12090b]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num font-bold text-[#00e344] bg-[#00e344]/15 border border-[#00e344]/30 px-2.5 py-0.5 rounded-md text-[12px]">
                        {item.shortCode}
                      </span>
                      <span className="text-[14px] font-semibold text-white" dir="ltr">
                        {item.deviceLabel}
                      </span>
                      <span className="rounded-md bg-[#00e344]/15 border border-[#00e344]/30 px-2 py-0.5 text-[11px] font-semibold text-[#00e344]">
                        مسموح له بالدخول
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#a38f92] flex flex-wrap items-center gap-3">
                      {item.approvedAt && <span>تمت الموافقة: {formatDateTime(item.approvedAt, DEV_SETTINGS)}</span>}
                      <span>آخر تواجد: {formatDateTime(item.lastSeenAt, DEV_SETTINGS)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDecision(item, 'rejected')}
                      className="rounded-xl border border-[#e35d6a]/45 bg-[#e35d6a]/20 hover:bg-[#e35d6a]/35 px-4 py-2 text-[13px] font-bold text-[#fda4af] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>رفض وإخراج الآن</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Rejected History */}
        {rejectedList.length > 0 && (
          <section className="rounded-2xl border border-[#e35d6a]/22 bg-[#1a1013]/68 backdrop-blur-xl p-5 space-y-4">
            <h2 className="text-[15px] font-bold text-[#fda4af] flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" />
              <span>الأجهزة المرفوضة ({rejectedList.length})</span>
            </h2>
            <div className="space-y-2.5">
              {rejectedList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#e35d6a]/20 bg-[#12090b]/65 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-[12px] font-bold text-[#fda4af]">
                        {item.shortCode}
                      </span>
                      <span className="text-[13px] text-[#e2d4d6]" dir="ltr">
                        {item.deviceLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#a38f92]">
                      {item.rejectedAt ? `وقت الرفض: ${formatDateTime(item.rejectedAt, DEV_SETTINGS)}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDecision(item, 'approved')}
                      className="rounded-lg border border-[#00e344]/30 bg-[#00e344]/15 hover:bg-[#00e344]/25 px-3 py-1.5 text-[12px] font-semibold text-[#00e344] cursor-pointer"
                    >
                      إعادة الموافقة
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={async () => {
                        setBusyId(item.id);
                        try {
                          await deleteAccessRequest(item.id);
                          onNotify('success', 'تم حذف السجل', item.shortCode);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 p-1.5 text-[#c7b3b6] cursor-pointer"
                      title="حذف السجل"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
