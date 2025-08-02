import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from '../../services/api'

const getStoredUser = () => {
    try {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        return null;
    }
};

const getStoredToken = () => {
    return localStorage.getItem('token');
};

export const loginUser = createAsyncThunk('auth/loginUser', async (credentials) => {
  const response = await api.post('/users/login', credentials);
  return response.data;
});

export const registerUser=createAsyncThunk('auth/registerUser',async(userInfo)=>{
    const response=await api.post('/users/register',userInfo);
    return response.data
})

const authSlice=createSlice({
    name:'auth',
    initialState:{
        user:getStoredUser(),
        token:getStoredToken(),
        isLoggedIn:!!getStoredToken(),
        status:'idle',
        error:null
    },
    reducers:{
        logout:(state)=>{
            state.user=null
            state.token=null
            state.isLoggedIn=false
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isLoggedIn = true;
                state.error = null;

                // Save user and token to localStorage
                localStorage.setItem('user', JSON.stringify(action.payload.user));
                localStorage.setItem('token', action.payload.token);
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload ? action.payload.message : 'Login failed';
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isLoggedIn = true;
                state.error = null;
                
                // Save user and token to localStorage
                localStorage.setItem('user', JSON.stringify(action.payload.user));
                localStorage.setItem('token', action.payload.token);
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload ? action.payload.message : 'Registration failed';
            });
    }
})

export const {logout}=authSlice.actions
export default authSlice.reducer