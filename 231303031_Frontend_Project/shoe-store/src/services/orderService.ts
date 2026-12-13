import { api } from './api';
import type { NewOrder, Order, PayMethod } from '../types/order';

export function fmtPay(pay: PayMethod): string {
  return pay === 'bank' ? 'Chuyển khoản' : 'Thanh toán khi nhận hàng (COD)';
}

export function itemSize(item: any): string | number {
  return item.size || (Array.isArray(item.sizes) && item.sizes[0]) || 38;
}

export function itemColor(item: any): string {
  return (item.color && String(item.color).trim()) || (Array.isArray(item.colors) && item.colors[0]) || 'Đen';
}

export async function fetchOrdersApi(): Promise<Order[]> {
  const res = await api.get<Order[]>('/orders');
  return res.data;
}

export async function createOrderApi(data: NewOrder): Promise<Order> {
  const res = await api.post<Order>('/orders', data);
  return res.data;
}
