import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User, AuthState } from '../../types';

const getInitialState = (): AuthState => {
    const token = localStorage.getItem('dayflow_token');
    const userStr = localStorage.getItem('dayflow_user');

    let user: User | null = null;
    if (userStr) {
        try {
            user = JSON.parse(userStr);
        } catch {
            localStorage.removeItem('dayflow_user');
        }
    }

    return {
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading: false,
    };
};

const authSlice = createSlice({
    name: 'auth',
    initialState: getInitialState(),
    reducers: {
        setCredentials: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            state.isLoading = false;

            localStorage.setItem('dayflow_token', action.payload.token);
            localStorage.setItem('dayflow_user', JSON.stringify(action.payload.user));
        },

        updateUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
            localStorage.setItem('dayflow_user', JSON.stringify(action.payload));
        },

        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.isLoading = false;

            localStorage.removeItem('dayflow_token');
            localStorage.removeItem('dayflow_user');
        },

        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
    },
});

export const { setCredentials, updateUser, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
