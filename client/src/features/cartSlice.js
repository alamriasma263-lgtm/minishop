import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = "http://localhost:3001/api/cart";

// ✅ fetch cart (مرة وحدة بعد login)
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE}/getCart/${userId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

// ✅ save cart (مرة وحدة عند checkout)
export const syncCartToDB = createAsyncThunk(
  "cart/syncCartToDB",
  async ({ userId, items }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${BASE}/sync`, {
        userId,
        items,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    isLoading: false,
    error: null,
  },

  // ✅ كل العمليات LOCAL فقط
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;

      const existing = state.items.find(
        (item) => item.productId === product.productId
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({
          productId: product.productId,
          name: product.name,
          price: product.price,
          quantity: 1,
        });
      }
    },

    increaseQty: (state, action) => {
      const item = state.items.find(
        (i) => i.productId === action.payload
      );
      if (item) item.quantity += 1;
    },

    decreaseQty: (state, action) => {
      const item = state.items.find(
        (i) => i.productId === action.payload
      );

      if (item && item.quantity > 1) {
        item.quantity -= 1;
      } else {
        state.items = state.items.filter(
          (i) => i.productId !== action.payload
        );
      }
    },

    removeItem: (state, action) => {
      state.items = state.items.filter(
        (i) => i.productId !== action.payload
      );
    },

    clearCart: (state) => {
      state.items = [];
    },
  },

  extraReducers: (builder) => {
    builder
      // fetchCart
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.error = action.payload;
        state.isLoading = false;
      })

      // syncCartToDB
      .addCase(syncCartToDB.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(syncCartToDB.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(syncCartToDB.rejected, (state, action) => {
        state.error = action.payload;
        state.isLoading = false;
      });
  },
});

export const {
  addToCart,
  increaseQty,
  decreaseQty,
  removeItem,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;