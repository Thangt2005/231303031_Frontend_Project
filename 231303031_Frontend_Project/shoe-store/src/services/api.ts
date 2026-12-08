import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { RegisterData, User } from '../types/auth';

interface StoredUser extends User {
  password: string;
}

const KEY_USERS = 'users';
const KEY_TOKEN = 'token';

const MOCK_USERS: StoredUser[] = [
  {
    id: 1,
    username: 'tranductri',
    password: '123',
    name: 'Trần Đức Trí',
    email: 'tranductri@gmail.com',
    address: 'Thủ Đức, TP. Hồ Chí Minh',
    sdt: '0901234567',
  },
  {
    id: 2,
    username: 'minhkhang',
    password: '123',
    name: 'Lê Minh Khang',
    email: 'minhkhang@gmail.com',
    address: 'Bình Thạnh, TP. Hồ Chí Minh',
    sdt: '0912345678',
  },
  {
    id: 3,
    username: 'giakhanh',
    password: '123',
    name: 'Nguyễn Gia Khánh',
    email: 'giakhanh@gmail.com',
    address: 'Quận 1, TP. Hồ Chí Minh',
    sdt: '0923456789',
  },
  {
    id: 4,
    username: 'huuthinh',
    password: '123',
    name: 'Phạm Hữu Thịnh',
    email: 'huuthinh@gmail.com',
    address: 'Quận 3, TP. Hồ Chí Minh',
    sdt: '0934567890',
  },
  {
    id: 5,
    username: 'thanhdung',
    password: '123',
    name: 'Hoàng Thanh Dung',
    email: 'thanhdung@gmail.com',
    address: 'Quận 5, TP. Hồ Chí Minh',
    sdt: '0945678901',
  },
];

function getUsers(): StoredUser[] {
  const raw = localStorage.getItem(KEY_USERS);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return MOCK_USERS;
    }
  }
  localStorage.setItem(KEY_USERS, JSON.stringify(MOCK_USERS));
  return MOCK_USERS;
}

function stripPass(u: StoredUser): User {
  const { password: _, ...safe } = u;
  return safe;
}

function makeToken(uid: number): string {
  return `fake-jwt.${btoa(String(uid))}.${Date.now()}`;
}

function wait(ms = 250) {
  return new Promise((r) => setTimeout(r, ms));
}

function fail(
  config: InternalAxiosRequestConfig,
  status: number,
  message: string
): never {
  throw new AxiosError(message, String(status), config, undefined, {
    status,
    statusText: 'Error',
    headers: {},
    config,
    data: { message },
  });
}

function ok<T>(
  config: InternalAxiosRequestConfig,
  data: T,
  status = 200
): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
  };
}

async function fakeAdapter(config: InternalAxiosRequestConfig) {
  await wait();
  const path = (config.url || '').replace(/^\/+/, '');
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
  const users = getUsers();

  if (config.method === 'post' && path === 'auth/login') {
    const key = String(body.username || '').trim().toLowerCase();
    const found = users.find(
      (u) => u.username.toLowerCase() === key || u.email.toLowerCase() === key
    );
    if (!found || found.password !== body.password) {
      fail(config, 401, 'Sai tên người dùng hoặc mật khẩu');
    }
    return ok(config, { user: stripPass(found), token: makeToken(found.id) });
  }

  if (config.method === 'post' && path === 'auth/register') {
    const data = body as RegisterData;
    if (users.some((u) => u.username.toLowerCase() === data.username.toLowerCase())) {
      fail(config, 409, 'Tên người dùng đã tồn tại');
    }
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      fail(config, 409, 'Email đã được đăng ký');
    }
    const created: StoredUser = {
      id: Date.now(),
      username: data.username,
      password: data.password,
      name: data.name || data.username,
      email: data.email,
      address: data.address || '',
      sdt: data.sdt || '',
    };
    localStorage.setItem(KEY_USERS, JSON.stringify([...users, created]));
    return ok(config, { user: stripPass(created), token: makeToken(created.id) }, 201);
  }

  if (config.method === 'post' && path === 'auth/reset-password') {
    const mail = String(body.email || '').trim().toLowerCase();
    const idx = users.findIndex((u) => u.email.toLowerCase() === mail);
    if (idx === -1) {
      fail(config, 404, 'Email không tồn tại');
    }
    users[idx].password = body.newPassword;
    localStorage.setItem(KEY_USERS, JSON.stringify(users));
    return ok(config, { message: 'Đặt lại mật khẩu thành công' });
  }

  fail(config, 404, 'Endpoint không tồn tại');
}

export const api = axios.create({
  baseURL: '/api',
  timeout: 5000,
  adapter: fakeAdapter,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(KEY_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
