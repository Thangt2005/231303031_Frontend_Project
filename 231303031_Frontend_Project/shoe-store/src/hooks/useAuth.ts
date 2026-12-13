import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearAuthError,
  closeLogin,
  loginUser,
  logout,
  openLogin,
  registerUser,
  resetPassUser,
} from '../store/slice/AuthSlice';
import type { AppDispatch, RootState } from '../store/store';
import type { ApiRes, RegisterData } from '../types/auth';

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, token, status, error, isLoginOpen, loginMessage } = useSelector(
    (state: RootState) => state.auth
  );

  const login = useCallback(
    async (username: string, password: string): Promise<ApiRes> => {
      try {
        await dispatch(loginUser({ username, password })).unwrap();
        return { success: true };
      } catch (msg) {
        return { success: false, message: String(msg) };
      }
    },
    [dispatch]
  );

  const register = useCallback(
    async (data: RegisterData): Promise<ApiRes> => {
      try {
        await dispatch(registerUser(data)).unwrap();
        return { success: true };
      } catch (msg) {
        return { success: false, message: String(msg) };
      }
    },
    [dispatch]
  );

  const resetPass = useCallback(
    async (email: string, newPassword: string): Promise<ApiRes> => {
      try {
        await dispatch(resetPassUser({ email, newPassword })).unwrap();
        return { success: true };
      } catch (msg) {
        return { success: false, message: String(msg) };
      }
    },
    [dispatch]
  );

  return {
    user,
    token,
    loading: status === 'loading',
    error,
    isLoginOpen,
    loginMessage,
    login,
    register,
    resetPass,
    logout: useCallback(() => dispatch(logout()), [dispatch]),
    openLogin: useCallback((msg?: string) => dispatch(openLogin(msg)), [dispatch]),
    closeLogin: useCallback(() => dispatch(closeLogin()), [dispatch]),
    clearError: useCallback(() => dispatch(clearAuthError()), [dispatch]),
  };
}
