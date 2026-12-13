import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { createOrderApi, fetchOrdersApi } from '../../services/orderService';
import type { NewOrder, Order } from '../../types/order';

interface OrderState {
  list: Order[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: OrderState = {
  list: [],
  status: 'idle',
  error: null,
};

function getErrMsg(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  return fallback;
}

export const fetchOrders = createAsyncThunk<
  Order[],
  void,
  { rejectValue: string }
>('orders/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await fetchOrdersApi();
  } catch (err) {
    return rejectWithValue(getErrMsg(err, 'Không tải được đơn hàng'));
  }
});

export const createOrder = createAsyncThunk<
  Order,
  NewOrder,
  { rejectValue: string }
>('orders/create', async (data, { rejectWithValue }) => {
  try {
    return await createOrderApi(data);
  } catch (err) {
    return rejectWithValue(getErrMsg(err, 'Đặt hàng thất bại'));
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrders(state) {
      state.list = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.fulfilled, (state, action: PayloadAction<Order[]>) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action: PayloadAction<Order>) => {
        state.status = 'succeeded';
        state.list = [action.payload, ...state.list];
      })
      .addMatcher(
        (a) => a.type.startsWith('orders/') && a.type.endsWith('/pending'),
        (state) => {
          state.status = 'loading';
          state.error = null;
        }
      )
      .addMatcher(
        (a) => a.type.startsWith('orders/') && a.type.endsWith('/rejected'),
        (state, action: PayloadAction<string | undefined>) => {
          state.status = 'failed';
          state.error = action.payload || 'Có lỗi xảy ra';
        }
      );
  },
});

export const { clearOrders } = orderSlice.actions;
export default orderSlice.reducer;
