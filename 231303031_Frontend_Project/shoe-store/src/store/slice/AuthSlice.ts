import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  clearSession,
  getSession,
  loginApi,
  registerApi,
  resetPassApi,
  saveSession,
} from '../../services/authService';
import type { AuthRes, RegisterData, User } from '../../types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  isLoginOpen: boolean;
  loginMessage: string;
}

const session = getSession();

const initialState: AuthState = {
  user: session.user,
  token: session.token,
  status: 'idle',
  error: null,
  isLoginOpen: false,
  loginMessage: '',
};

function getErrMsg(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  return fallback;
}

export const loginUser = createAsyncThunk<
  AuthRes,
  { username: string; password: string },
  { rejectValue: string }
>('auth/login', async ({ username, password }, { rejectWithValue }) => {
  try {
    return await loginApi(username, password);
  } catch (err) {
    return rejectWithValue(getErrMsg(err, 'Đăng nhập thất bại'));
  }
});

export const registerUser = createAsyncThunk<
  AuthRes,
  RegisterData,
  { rejectValue: string }
>('auth/register', async (data, { rejectWithValue }) => {
  try {
    return await registerApi(data);
  } catch (err) {
    return rejectWithValue(getErrMsg(err, 'Đăng ký thất bại'));
  }
});

export const resetPassUser = createAsyncThunk<
  void,
  { email: string; newPassword: string },
  { rejectValue: string }
>('auth/resetPass', async ({ email, newPassword }, { rejectWithValue }) => {
  try {
    await resetPassApi(email, newPassword);
  } catch (err) {
    return rejectWithValue(getErrMsg(err, 'Đặt lại mật khẩu thất bại'));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      state.isLoginOpen = false;
      state.loginMessage = '';
      clearSession();
    },
    openLogin(state, action: PayloadAction<string | undefined>) {
      state.loginMessage = action.payload || '';
      state.isLoginOpen = true;
    },
    closeLogin(state) {
      state.isLoginOpen = false;
      state.loginMessage = '';
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const onAuthOk = (state: AuthState, action: PayloadAction<AuthRes>) => {
      state.status = 'succeeded';
      state.user = action.payload.user;
      state.token = action.payload.token;
      saveSession(action.payload.user, action.payload.token);
    };

    builder
      .addCase(loginUser.fulfilled, onAuthOk)
      .addCase(registerUser.fulfilled, onAuthOk)
      .addCase(resetPassUser.fulfilled, (state) => {
        state.status = 'succeeded';
      })
      .addMatcher(
        (a) => a.type.startsWith('auth/') && a.type.endsWith('/pending'),
        (state) => {
          state.status = 'loading';
          state.error = null;
        }
      )
      .addMatcher(
        (a) => a.type.startsWith('auth/') && a.type.endsWith('/rejected'),
        (state, action: PayloadAction<string | undefined>) => {
          state.status = 'failed';
          state.error = action.payload || 'Có lỗi xảy ra';
        }
      );
  },
});

export const { logout, openLogin, closeLogin, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
