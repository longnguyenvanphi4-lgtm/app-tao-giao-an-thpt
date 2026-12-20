import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  linkWithCredential,
  linkWithPopup,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  unlink,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  loadCloudUserProfile,
  upsertCloudUserProfile,
  type CloudUserProfile,
} from '../lib/cloudStorage.ts';
import { auth, googleProvider, testConnection } from '../lib/firebase.ts';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isVerified: boolean;
  profile: CloudUserProfile | null;
  linkedProviders: string[];
  connectionOk: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  linkGoogleAccount: () => Promise<void>;
  linkEmailPassword: (email: string, password: string) => Promise<void>;
  unlinkProvider: (providerId: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  refreshUser: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>;
  saveProfileDefaults: (defaults: {
    displayName?: string;
    teacherName: string;
    schoolName: string;
    department: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function mapAuthErrorToVietnamese(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Bạn đã đóng cửa sổ đăng nhập trước khi hoàn tất.';
    case 'auth/popup-blocked':
      return 'Trình duyệt đang chặn cửa sổ bật lên. Vui lòng cho phép pop-up rồi thử lại.';
    case 'auth/cancelled-popup-request':
      return 'Yêu cầu đăng nhập trước đó đã bị hủy. Vui lòng thử lại.';
    case 'auth/unauthorized-domain':
      return 'Tên miền hiện tại chưa được cấp phép trong Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/operation-not-allowed':
      return 'Phương thức Email/Mật khẩu chưa được bật. Hãy vào Firebase Console → Authentication → Sign-in method → bật "Email/Password" để sử dụng.';
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký trước đó. Hãy chuyển sang tab Đăng nhập hoặc liên kết tài khoản.';
    case 'auth/invalid-email':
      return 'Địa chỉ email chưa đúng định dạng.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu. Vui lòng nhập tối thiểu 6 ký tự.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email hoặc mật khẩu chưa chính xác.';
    case 'auth/too-many-requests':
      return 'Quá nhiều lần thử liên tiếp. Vui lòng đợi ít phút rồi thử lại.';
    case 'auth/credential-already-in-use':
      return 'Phương thức đăng nhập này đã được liên kết với một tài khoản khác.';
    case 'auth/provider-already-linked':
      return 'Phương thức này đã được liên kết sẵn với tài khoản của bạn.';
    case 'auth/requires-recent-login':
      return 'Vì lý do bảo mật, vui lòng đăng xuất rồi đăng nhập lại trước khi thực hiện thao tác này.';
    default:
      return error instanceof Error ? error.message : 'Không thể hoàn tất thao tác tài khoản.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<CloudUserProfile | null>(null);
  const [connectionOk, setConnectionOk] = useState(true);
  const [, setRefreshTick] = useState(0);

  useEffect(() => {
    void testConnection().then(setConnectionOk);
  }, []);

  const syncProfile = useCallback(async (u: User | null) => {
    if (!u) {
      setProfile(null);
      return;
    }
    const providers = u.providerData.map((p) => p.providerId).filter(Boolean);
    try {
      const existing = await loadCloudUserProfile(u.uid);
      if (existing) {
        setProfile({
          ...existing,
          email: u.email || existing.email,
          displayName: existing.displayName || u.displayName || '',
          linkedProviders: providers.length > 0 ? providers : existing.linkedProviders,
        });
      } else {
        const fresh: CloudUserProfile = {
          uid: u.uid,
          email: u.email || '',
          displayName: u.displayName || u.email?.split('@')[0] || 'Giáo viên',
          teacherName: u.displayName || '',
          schoolName: '',
          department: '',
          linkedProviders: providers,
        };
        setProfile(fresh);
        if (u.emailVerified) {
          await upsertCloudUserProfile(fresh);
        }
      }
    } catch {
      // Keep auth state usable locally if Firestore rules reject an unverified session or transient error.
      setProfile({
        uid: u.uid,
        email: u.email || '',
        displayName: u.displayName || u.email?.split('@')[0] || 'Giáo viên',
        teacherName: u.displayName || '',
        schoolName: '',
        department: '',
        linkedProviders: providers,
      });
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
      void syncProfile(current);
    });
    return () => unsub();
  }, [syncProfile]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      }
      await sendEmailVerification(cred.user);
      setUser(auth.currentUser);
      await syncProfile(auth.currentUser);
    },
    [syncProfile]
  );

  const linkGoogleAccount = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
    const cred = await linkWithPopup(auth.currentUser, googleProvider);
    setUser(cred.user);
    const providers = cred.user.providerData.map((p) => p.providerId).filter(Boolean);
    if (cred.user.emailVerified && cred.user.email) {
      await upsertCloudUserProfile({
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: profile?.displayName || cred.user.displayName || 'Giáo viên',
        teacherName: profile?.teacherName || cred.user.displayName || '',
        schoolName: profile?.schoolName || '',
        department: profile?.department || '',
        linkedProviders: providers,
      });
    }
    await syncProfile(cred.user);
  }, [profile, syncProfile]);

  const linkEmailPassword = useCallback(
    async (email: string, password: string) => {
      if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
      const credential = EmailAuthProvider.credential(email.trim(), password);
      const cred = await linkWithCredential(auth.currentUser, credential);
      setUser(cred.user);
      const providers = cred.user.providerData.map((p) => p.providerId).filter(Boolean);
      if (cred.user.emailVerified && cred.user.email) {
        await upsertCloudUserProfile({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: profile?.displayName || cred.user.displayName || 'Giáo viên',
          teacherName: profile?.teacherName || cred.user.displayName || '',
          schoolName: profile?.schoolName || '',
          department: profile?.department || '',
          linkedProviders: providers,
        });
      }
      await syncProfile(cred.user);
    },
    [profile, syncProfile]
  );

  const unlinkProvider = useCallback(
    async (providerId: string) => {
      if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
      if (auth.currentUser.providerData.length <= 1) {
        throw new Error('Cần giữ lại ít nhất 1 phương thức đăng nhập cho tài khoản.');
      }
      const updated = await unlink(auth.currentUser, providerId);
      setUser(updated);
      await syncProfile(updated);
    },
    [syncProfile]
  );

  const sendVerification = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setUser(refreshed);
    setRefreshTick((t) => t + 1);
    if (refreshed) {
      await syncProfile(refreshed);
      return refreshed.emailVerified;
    }
    return false;
  }, [syncProfile]);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const saveProfileDefaults = useCallback(
    async (defaults: {
      displayName?: string;
      teacherName: string;
      schoolName: string;
      department: string;
    }) => {
      if (!auth.currentUser) return;
      const providers = auth.currentUser.providerData.map((p) => p.providerId).filter(Boolean);
      const next: CloudUserProfile = {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email || '',
        displayName:
          defaults.displayName?.trim() ||
          profile?.displayName ||
          auth.currentUser.displayName ||
          'Giáo viên',
        teacherName: defaults.teacherName.trim(),
        schoolName: defaults.schoolName.trim(),
        department: defaults.department.trim(),
        linkedProviders: providers,
      };
      setProfile(next);
      if (auth.currentUser.emailVerified && next.email) {
        await upsertCloudUserProfile(next);
      }
    },
    [profile]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
  }, []);

  const linkedProviders = user ? user.providerData.map((p) => p.providerId).filter(Boolean) : [];

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isVerified: Boolean(user?.emailVerified),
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải được gọi bên trong AuthProvider.');
  return ctx;
}
