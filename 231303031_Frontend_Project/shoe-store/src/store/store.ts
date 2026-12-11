import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slice/AuthSlice';
import compareSlice from './slice/CompareSlice';
import orderSlice from './slice/OrderSlice';
import productSlice from './slice/ProductListSlice';
import wishlistSlice, { saveWishlist } from './slice/WishlistSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    orders: orderSlice,
    products: productSlice,
    compare: compareSlice,
    wishlist: wishlistSlice,
  },
});

store.subscribe(() => {
  saveWishlist(store.getState().wishlist.items);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
