import {configureStore} from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import cartReducer from '../features/cart/cartSlice'
import productReducer from '../features/products/productSlice'
import poolReducer from '../features/pool/poolSlice'

export const store=configureStore({
    reducer:{
        auth:authReducer,
        cart:cartReducer,
        products:productReducer,
        pool:poolReducer,
    },
})