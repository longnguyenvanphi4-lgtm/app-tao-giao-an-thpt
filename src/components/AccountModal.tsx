import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudUpload,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Unlink,
  User as UserIcon,
  X,
} from 'lucide-react';
import { mapAuthErrorToVietnamese, useAuth } from '../contexts/AuthContext.tsx';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  localPlanCount: number;
  cloudPlanCount: number;
  isSyncingCloud: boolean;
  lastSyncedAt: string | null;
  onSyncLocalToCloud: () => Promise<number>;
  onApplyProfileDefaults: (defaults: {
    teacherName: string;
    schoolName: string;
    department: string;
  }) => void;
}

type AuthMode = 'login' | 'register' | 'reset';

export function AccountModal({
  open,
  onClose,
  localPlanCount,
  cloudPlanCount,
  isSyncingCloud,
  lastSyncedAt,
  onSyncLocalToCloud,
  onApplyProfileDefaults,
}: AccountModalProps) {
  const {
    user,
    isVerified,
    profile,
    linkedProviders,
    connectionOk,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    linkGoogleAccount,
    linkEmailPassword,
    unlinkProvider,
    sendVerification,
    refreshUser,
    resetPassword,
    saveProfileDefaults,
    logout,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [linkEmail, setLinkEmail] = useState('');
  const [linkPassword, setLinkPassword] = useState('');
  const [showLinkEmailForm, setShowLinkEmailForm] = useState(false);

  const [teacherName, setTeacherName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [department, setDepartment] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err' | 'warn'; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setMessage(null);
    if (profile) {
      setTeacherName(profile.teacherName || '');
      setSchoolName(profile.schoolName || '');
      setDepartment(profile.department || '');
    }
    if (user?.email) {
      setLinkEmail(user.email);
    }
  }, [open, profile, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const hasGoogle = linkedProviders.includes('google.com');
  const hasPassword = linkedProviders.includes('password');

  const runAction = async (fn: () => Promise<void>, successText?: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      if (successText) setMessage({ type: 'ok', text: successText });
    } catch (err) {
      setMessage({ type: 'err', text: mapAuthErrorToVietnamese(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      await runAction(
        () => signInWithEmail(email, password),
        'Đăng nhập thành công. Giáo án đã lưu sẽ tự động đồng bộ.'
      );
    } else if (mode === 'register') {
      await runAction(
        () => signUpWithEmail(email, password, displayName),
        'Đã tạo tài khoản và gửi email xác minh. Vui lòng kiểm tra hộp thư để bật đồng bộ đám mây.'
      );
    } else {
      await runAction(
        () => resetPassword(email),
        'Đã gửi liên kết đặt lại mật khẩu tới email của bạn.'
      );
    }
  };

  const handleLinkEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await linkEmailPassword(linkEmail, linkPassword);
      setLinkPassword('');
      setShowLinkEmailForm(false);
    }, 'Đã liên kết mật khẩu thành công. Giờ bạn có thể đăng nhập bằng cả Google và Email/Mật khẩu.');
  };

  const handleSaveDefaults = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await saveProfileDefaults({ teacherName, schoolName, department });
      onApplyProfileDefaults({ teacherName, schoolName, department });
    }, 'Đã lưu thông tin giáo viên mặc định cho biểu mẫu soạn giáo án.');
  };

  const handleManualSync = async () => {
    await runAction(async () => {
      const count = await onSyncLocalToCloud();
      setMessage({
        type: 'ok',
        text:
          count > 0
            ? `Đã đẩy ${count} giáo án từ máy lên tài khoản đám mây.`
            : 'Tất cả giáo án cục bộ đã đồng bộ đầy đủ.',
      });
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#332C25] bg-[#1C1916] text-[#F5EFE8] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#332C25] bg-[#1C1916]/95 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F07C41]/15 text-[#F07C41]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="account-modal-title" className="text-base font-semibold">
                {user ? 'Tài khoản & Bảo mật' : 'Đăng nhập đồng bộ'}
              </h2>
              <p className="text-xs text-[#9C9286]">
                {user
                  ? 'Quản lý liên kết đăng nhập và giáo án đám mây'
                  : 'Dùng miễn phí không cần tài khoản, hoặc đăng nhập để đồng bộ'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tài khoản"
            className="cursor-pointer rounded-lg p-1.5 text-[#9C9286] transition-colors hover:bg-[#24201C] hover:text-[#F5EFE8]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {!connectionOk && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Chưa kết nối được máy chủ Firestore. Bạn vẫn có thể soạn và lưu giáo án trên trình
                duyệt bình thường.
              </span>
            </div>
          )}

          {message && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                message.type === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : message.type === 'warn'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              }`}
            >
              {message.type === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {!user ? (
            <>
              {/* Google Login Primary */}
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void runAction(
                    signInWithGoogle,
                    'Đăng nhập Google thành công. Giáo án đã sẵn sàng đồng bộ.'
                  )
                }
                className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#F5EFE8] px-4 py-3 text-sm font-semibold text-[#141210] transition-colors hover:bg-white disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                Tiếp tục với Google
              </button>

              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#9C9286]">
                <div className="h-px flex-1 bg-[#332C25]" />
                hoặc Email & Mật khẩu
                <div className="h-px flex-1 bg-[#332C25]" />
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#332C25] bg-[#141210] p-1 text-xs font-medium">
                {(
                  [
                    ['login', 'Đăng nhập'],
                    ['register', 'Đăng ký'],
                    ['reset', 'Quên MK'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMode(id);
                      setMessage(null);
                    }}
                    className={`cursor-pointer rounded-lg py-2 transition-colors ${
                      mode === id
                        ? 'bg-[#24201C] text-[#F5EFE8]'
                        : 'text-[#9C9286] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === 'register' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#C7BEB3]">
                      Họ và tên giáo viên
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="VD: Nguyễn Minh Anh"
                      maxLength={120}
                      className="w-full rounded-xl border border-[#332C25] bg-[#24201C] px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#C7BEB3]">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="giaovien@truongthpt.edu.vn"
                    maxLength={200}
                    className="w-full rounded-xl border border-[#332C25] bg-[#24201C] px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
                  />
                </div>
                {mode !== 'reset' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#C7BEB3]">
                      Mật khẩu
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full rounded-xl border border-[#332C25] bg-[#24201C] px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F07C41] px-4 py-2.5 text-sm font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32] disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {mode === 'login'
                    ? 'Đăng nhập bằng Email'
                    : mode === 'register'
                      ? 'Tạo tài khoản mới'
                      : 'Gửi email đặt lại mật khẩu'}
                </button>
              </form>

              <p className="rounded-xl border border-[#332C25] bg-[#141210] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#9C9286]">
                Lưu ý: Đăng nhập Google hoạt động ngay. Nếu bạn muốn dùng Email/Mật khẩu, quản trị
                viên dự án cần bật mục <span className="text-[#C7BEB3]">Email/Password</span> trong
                Firebase Console → Authentication → Sign-in method.
              </p>
            </>
          ) : (
            <>
              {/* Profile Card */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#332C25] bg-[#141210] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Ảnh đại diện'}
                      className="h-11 w-11 shrink-0 rounded-full border border-[#332C25] object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F07C41]/20 text-[#F07C41]">
                      <UserIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {profile?.displayName || user.displayName || 'Giáo viên'}
                    </div>
                    <div className="truncate text-xs text-[#9C9286]">{user.email}</div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-medium ${
                    isVerified
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {isVerified ? 'Đã xác minh' : 'Chưa xác minh'}
                </span>
              </div>

              {!isVerified && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
                  <p>
                    Tài khoản email chưa được xác minh nên dữ liệu tạm thời lưu cục bộ trên máy. Hãy
                    xác minh email để bật đồng bộ đám mây bảo mật.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void runAction(
                          sendVerification,
                          'Đã gửi lại email xác minh. Vui lòng kiểm tra cả mục Thư rác.'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400/20 px-3 py-1.5 font-medium text-amber-100 hover:bg-amber-400/30"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Gửi lại email xác minh
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void runAction(async () => {
                          const ok = await refreshUser();
                          setMessage(
                            ok
                              ? { type: 'ok', text: 'Email đã xác minh! Đồng bộ đám mây đã bật.' }
                              : {
                                  type: 'warn',
                                  text: 'Hệ thống vẫn chưa thấy xác nhận email. Vui lòng bấm link trong hộp thư trước.',
                                }
                          );
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-400/30 px-3 py-1.5 font-medium text-amber-100 hover:bg-amber-400/10"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Kiểm tra lại
                    </button>
                  </div>
                </div>
              )}

              {/* Cloud Sync Status */}
              <div className="rounded-xl border border-[#332C25] bg-[#141210] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Cloud className="h-4 w-4 text-[#F07C41]" aria-hidden="true" />
                    Đồng bộ giáo án đám mây
                  </div>
                  <span className="font-mono text-xs text-[#9C9286]">
                    {cloudPlanCount} đám mây · {localPlanCount} trên máy
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#9C9286]">
                  {lastSyncedAt
                    ? `Lần đồng bộ gần nhất: ${new Date(lastSyncedAt).toLocaleString('vi-VN')}`
                    : 'Giáo án được lưu riêng tư theo tài khoản của bạn trên Firestore.'}
                </p>
                {isVerified && localPlanCount > 0 && (
                  <button
                    type="button"
                    disabled={busy || isSyncingCloud}
                    onClick={() => void handleManualSync()}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#332C25] bg-[#24201C] px-3 py-2 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#F07C41] hover:text-[#F07C41] disabled:opacity-60"
                  >
                    {isSyncingCloud ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Đồng bộ giáo án từ máy lên tài khoản
                  </button>
                )}
              </div>

              {/* Linked Providers */}
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9C9286]">
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Phương thức đăng nhập liên kết
                </h3>

                {/* Google */}
                <div className="flex items-center justify-between rounded-xl border border-[#332C25] bg-[#24201C]/70 px-3.5 py-2.5">
                  <div>
                    <div className="text-sm font-medium">Tài khoản Google</div>
                    <div className="text-[11px] text-[#9C9286]">
                      {hasGoogle ? 'Đã liên kết' : 'Chưa liên kết'}
                    </div>
                  </div>
                  {hasGoogle ? (
                    <button
                      type="button"
                      disabled={busy || linkedProviders.length <= 1}
                      onClick={() =>
                        void runAction(
                          () => unlinkProvider('google.com'),
                          'Đã hủy liên kết tài khoản Google.'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#332C25] px-2.5 py-1.5 text-xs text-[#C7BEB3] hover:border-rose-400/50 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                      Gỡ liên kết
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void runAction(
                          linkGoogleAccount,
                          'Đã liên kết thành công với tài khoản Google.'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F07C41]/15 px-3 py-1.5 text-xs font-medium text-[#F07C41] hover:bg-[#F07C41]/25"
                    >
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Liên kết
                    </button>
                  )}
                </div>

                {/* Email/Password */}
                <div className="rounded-xl border border-[#332C25] bg-[#24201C]/70 px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Email & Mật khẩu</div>
                      <div className="text-[11px] text-[#9C9286]">
                        {hasPassword ? 'Đã liên kết mật khẩu riêng' : 'Chưa đặt mật khẩu'}
                      </div>
                    </div>
                    {hasPassword ? (
                      <div className="flex items-center gap-2">
                        {user.email && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void runAction(
                                () => resetPassword(user.email!),
                                'Đã gửi email đổi mật khẩu.'
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#332C25] px-2.5 py-1.5 text-xs text-[#C7BEB3] hover:text-[#F5EFE8]"
                          >
                            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                            Đổi MK
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy || linkedProviders.length <= 1}
                          onClick={() =>
                            void runAction(
                              () => unlinkProvider('password'),
                              'Đã gỡ liên kết đăng nhập Email/Mật khẩu.'
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#332C25] px-2.5 py-1.5 text-xs text-[#C7BEB3] hover:border-rose-400/50 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                          Gỡ
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setShowLinkEmailForm((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F07C41]/15 px-3 py-1.5 text-xs font-medium text-[#F07C41] hover:bg-[#F07C41]/25"
                      >
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Liên kết
                      </button>
                    )}
                  </div>

                  {showLinkEmailForm && !hasPassword && (
                    <form onSubmit={handleLinkEmailSubmit} className="mt-3 space-y-2.5 border-t border-[#332C25] pt-3">
                      <input
                        type="email"
                        required
                        value={linkEmail}
                        onChange={(e) => setLinkEmail(e.target.value)}
                        placeholder="Email liên kết"
                        className="w-full rounded-lg border border-[#332C25] bg-[#141210] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={linkPassword}
                        onChange={(e) => setLinkPassword(e.target.value)}
                        placeholder="Đặt mật khẩu mới (tối thiểu 6 ký tự)"
                        className="w-full rounded-lg border border-[#332C25] bg-[#141210] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowLinkEmailForm(false)}
                          className="cursor-pointer rounded-lg px-3 py-1.5 text-xs text-[#9C9286] hover:text-[#F5EFE8]"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="cursor-pointer rounded-lg bg-[#F07C41] px-3 py-1.5 text-xs font-semibold text-[#141210] hover:bg-[#DE6B32]"
                        >
                          Xác nhận liên kết
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Teaching Header Defaults */}
              <form onSubmit={handleSaveDefaults} className="space-y-3 border-t border-[#332C25] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9C9286]">
                  Thông tin giáo viên mặc định
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="Họ và tên giáo viên"
                    maxLength={120}
                    className="w-full rounded-xl border border-[#332C25] bg-[#24201C] px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Tổ chuyên môn (VD: Tổ Tin học)"
                    maxLength={160}
                    className="w-full rounded-xl border border-[#332C25] bg-[#24201C] px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Tên trường THPT"
                  maxLength={200}
                  className="w-full rounded-xl border border-[#332C25] bg-[#24201C] px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
                />
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={busy}
                    className="cursor-pointer rounded-xl bg-[#24201C] px-3.5 py-2 text-xs font-medium text-[#F5EFE8] transition-colors hover:bg-[#332C25]"
                  >
                    Lưu thông tin mặc định
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        await logout();
                        onClose();
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Đăng xuất
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
