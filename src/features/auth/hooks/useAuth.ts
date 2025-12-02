import { useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores';
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOutUser,
  resetPassword,
  updateUserProfile,
  updateUserPreferences,
  subscribeToAuthChanges,
} from '../services/authService';
import type { User, UserPreferences } from '@/types';

export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    setUser,
    setLoading,
    setError,
    logout: clearAuthState,
  } = useAuthStore();

  // Subscribe to auth state changes
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToAuthChanges((user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);

  // Email/Password Login
  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setLoading(true);
        setError(null);
        const user = await signInWithEmail(email, password);
        setUser(user);
        return user;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      }
    },
    [setUser, setLoading, setError]
  );

  // Email/Password Register
  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      try {
        setLoading(true);
        setError(null);
        const user = await signUpWithEmail(email, password, displayName);
        setUser(user);
        return user;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      }
    },
    [setUser, setLoading, setError]
  );

  // Google Login
  const loginWithGoogle = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const user = await signInWithGoogle();
      setUser(user);
      return user;
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    }
  }, [setUser, setLoading, setError]);

  // Logout
  const logout = useCallback(async () => {
    try {
      await signOutUser();
      clearAuthState();
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, [clearAuthState]);

  // Password Reset
  const sendPasswordReset = useCallback(
    async (email: string) => {
      try {
        setLoading(true);
        setError(null);
        await resetPassword(email);
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setError]
  );

  // Update Profile
  const updateProfile = useCallback(
    async (updates: Partial<Omit<User, 'id' | 'createdAt'>>) => {
      if (!user) throw new Error('로그인이 필요합니다.');

      try {
        await updateUserProfile(user.id, updates);
        setUser({ ...user, ...updates });
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      }
    },
    [user, setUser, setError]
  );

  // Update Preferences
  const updatePreferences = useCallback(
    async (preferences: Partial<UserPreferences>) => {
      if (!user) throw new Error('로그인이 필요합니다.');

      try {
        await updateUserPreferences(user.id, preferences);
        setUser({
          ...user,
          preferences: { ...user.preferences, ...preferences },
        });
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      }
    },
    [user, setUser, setError]
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    loginWithGoogle,
    logout,
    sendPasswordReset,
    updateProfile,
    updatePreferences,
  };
}

// Error message helper
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message;

    // Firebase error codes
    if (message.includes('auth/user-not-found')) {
      return '등록되지 않은 이메일입니다.';
    }
    if (message.includes('auth/wrong-password')) {
      return '비밀번호가 올바르지 않습니다.';
    }
    if (message.includes('auth/email-already-in-use')) {
      return '이미 사용 중인 이메일입니다.';
    }
    if (message.includes('auth/weak-password')) {
      return '비밀번호는 6자 이상이어야 합니다.';
    }
    if (message.includes('auth/invalid-email')) {
      return '올바른 이메일 형식이 아닙니다.';
    }
    if (message.includes('auth/popup-closed-by-user')) {
      return '로그인이 취소되었습니다.';
    }
    if (message.includes('auth/network-request-failed')) {
      return '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.';
    }
    if (message.includes('auth/too-many-requests')) {
      return '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.';
    }

    return message;
  }

  return '알 수 없는 오류가 발생했습니다.';
}

export default useAuth;
