import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearOrders, createOrder, fetchOrders } from '../store/slice/OrderSlice';
import type { AppDispatch, RootState } from '../store/store';
import type { NewOrder, Order } from '../types/order';

export function useOrders() {
  const dispatch = useDispatch<AppDispatch>();
  const { list, status, error } = useSelector((state: RootState) => state.orders);

  const loadOrders = useCallback(() => {
    return dispatch(fetchOrders());
  }, [dispatch]);

  const placeOrder = useCallback(
    async (data: NewOrder): Promise<{ success: boolean; order?: Order; message?: string }> => {
      try {
        const order = await dispatch(createOrder(data)).unwrap();
        return { success: true, order };
      } catch (msg) {
        return { success: false, message: String(msg) };
      }
    },
    [dispatch]
  );

  return {
    list,
    loading: status === 'loading',
    error,
    loadOrders,
    placeOrder,
    clearOrders: useCallback(() => dispatch(clearOrders()), [dispatch]),
  };
}
