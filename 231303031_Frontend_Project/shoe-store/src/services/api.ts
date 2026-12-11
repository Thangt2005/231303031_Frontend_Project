import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { RegisterData, User } from '../types/auth';
import type { NewOrder, Order } from '../types/order';

interface StoredUser extends User {
  password: string;
}

const KEY_USERS = 'users';
const KEY_TOKEN = 'token';
const KEY_ORDERS = 'orders_by_user';
const KEY_ORDERS_SEED = 'orders_seeded';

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

function getTokenUid(config: InternalAxiosRequestConfig): number | null {
  const raw = String(config.headers?.Authorization || '');
  if (!raw.startsWith('Bearer ')) return null;
  const parts = raw.slice(7).split('.');
  if (parts.length < 2) return null;
  try {
    const uid = Number(atob(parts[1]));
    return Number.isFinite(uid) && uid > 0 ? uid : null;
  } catch {
    return null;
  }
}

const MOCK_ORDERS: Record<number, Order[]> = {
  1: [
    {
      id: 'DH100001',
      uid: 1,
      name: 'Trần Đức Trí',
      sdt: '0901234567',
      address: 'Thủ Đức, TP. Hồ Chí Minh',
      note: 'Giao giờ hành chính',
      pay: 'cod',
      items: [
        {
          id: 1,
          name: "Nike Air Force 1 '07",
          price: 2390000,
          qty: 1,
          size: 41,
          color: 'Trắng',
        },
      ],
      total: 2390000,
      code: 'SHOE10',
      off: 150000,
      final: 2240000,
      status: 'Đang giao hàng',
      createdAt: '25/11/2026, 14:20:00',
    },
    {
      id: 'DH100002',
      uid: 1,
      name: 'Trần Đức Trí',
      sdt: '0901234567',
      address: 'Thủ Đức, TP. Hồ Chí Minh',
      note: '',
      pay: 'bank',
      items: [
        {
          id: 2,
          name: 'Adidas Samba OG',
          price: 2650000,
          qty: 1,
          size: 40,
          color: 'Đen',
        },
      ],
      total: 2650000,
      code: 'GIAM50K',
      off: 50000,
      final: 2600000,
      status: 'Đã giao',
      createdAt: '20/11/2026, 09:15:00',
    },
    {
      id: 'DH100003',
      uid: 1,
      name: 'Trần Đức Trí',
      sdt: '0901234567',
      address: 'Thủ Đức, TP. Hồ Chí Minh',
      note: 'Đổi size khác',
      pay: 'cod',
      items: [
        {
          id: 4,
          name: 'Vans Old Skool',
          price: 1650000,
          qty: 1,
          size: 42,
          color: 'Đen',
        },
      ],
      total: 1650000,
      code: '',
      off: 0,
      final: 1650000,
      status: 'Đã hủy',
      createdAt: '15/11/2026, 18:40:00',
    },
  ],
  2: [
    {
      id: 'DH200001',
      uid: 2,
      name: 'Lê Minh Khang',
      sdt: '0912345678',
      address: 'Bình Thạnh, TP. Hồ Chí Minh',
      note: '',
      pay: 'bank',
      items: [
        {
          id: 1,
          name: "Nike Air Force 1 '07",
          price: 2390000,
          qty: 1,
          size: 40,
          color: 'Đen',
        },
      ],
      total: 2390000,
      code: '',
      off: 0,
      final: 2390000,
      status: 'Đang giao hàng',
      createdAt: '26/11/2026, 10:05:00',
    },
  ],
};

function readOrders(): Record<number, Order[]> {
  let map: Record<number, Order[]> = {};
  const raw = localStorage.getItem(KEY_ORDERS);
  if (raw) {
    try {
      map = JSON.parse(raw);
    } catch {
      map = {};
    }
  }
  if (!localStorage.getItem(KEY_ORDERS_SEED)) {
    for (const [k, mocks] of Object.entries(MOCK_ORDERS)) {
      const uid = Number(k);
      const cur = map[uid] || [];
      const ids = new Set(cur.map((o) => o.id));
      map[uid] = [...cur, ...mocks.filter((m) => !ids.has(m.id))];
    }
    localStorage.setItem(KEY_ORDERS, JSON.stringify(map));
    localStorage.setItem(KEY_ORDERS_SEED, '1');
  }
  return map;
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

  if (config.method === 'get' && path === 'orders') {
    const uid = getTokenUid(config);
    if (!uid) fail(config, 401, 'Vui lòng đăng nhập để xem đơn hàng');
    const map = readOrders();
    return ok(config, map[uid] ? [...map[uid]] : []);
  }

  if (config.method === 'post' && path === 'orders') {
    const uid = getTokenUid(config);
    if (!uid) fail(config, 401, 'Vui lòng đăng nhập để đặt hàng');
    const data = body as NewOrder;
    const order: Order = {
      ...data,
      uid,
      id: `DH${Date.now().toString().slice(-6)}`,
      status: data.status || 'Đang xử lý',
      createdAt: new Date().toLocaleString('vi-VN'),
    };
    const map = readOrders();
    map[uid] = [order, ...(map[uid] || [])];
    localStorage.setItem(KEY_ORDERS, JSON.stringify(map));
    return ok(config, order, 201);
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
