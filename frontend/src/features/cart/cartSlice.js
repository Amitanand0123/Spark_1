import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";
import {logout} from '../auth/authSlice'


const getStoredCart = () => {
    try {
        const storedCart = localStorage.getItem('cartItems');
        return storedCart ? JSON.parse(storedCart) : [];
    } catch (error) {
        console.error("Failed to parse cart from localStorage", error);
        return [];
    }
};

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { getState }) => {
    const { auth } = getState();
    if (!auth.isLoggedIn) return [];
    try {
        const response = await api.get('/cart');
        // Save the freshly fetched cart to localStorage
        localStorage.setItem('cartItems', JSON.stringify(response.data.cart));
        return response.data.cart;
    } catch (error) {
        // If fetching fails (e.g., expired token), clear the local cart
        localStorage.removeItem('cartItems');
        return [];
    }
});

export const addToCart = createAsyncThunk('cart/addToCart', async (product, { dispatch }) => {
    await api.post('cart/add', { productId: product.id, quantity: 1 });
    console.log("Product added to cart");
    dispatch(fetchCart());
});

export const updateQuantity = createAsyncThunk(
  'cart/updateQuantity',
  async ({ productId, amount }, { dispatch }) => {
    await api.post('/cart/add', { productId, quantity: amount });
    dispatch(fetchCart());
  }
);

export const removeFromCart = createAsyncThunk('cart/removeFromCart', async (productId, { dispatch }) => {
    await api.post('/cart/remove', { productId });
    dispatch(fetchCart());
});

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        items: getStoredCart(),
        status: 'idle',
    },
    reducers: {
        clearCart: (state) => {
            state.items = [];
            state.status = 'idle';
            localStorage.removeItem('cartItems');
        }
    },
    extraReducers: (builder) => {
        builder
             .addCase(fetchCart.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchCart.rejected, (state) => {
                state.status = 'failed';
                state.items = [];
            })
            .addCase(logout, (state) => {
                state.items = [];
                state.status = 'idle';
                localStorage.removeItem('cartItems');
            });
    }
});

export const { clearCart } = cartSlice.actions;

export default cartSlice.reducer;