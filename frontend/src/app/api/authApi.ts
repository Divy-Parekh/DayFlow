import api from './baseApi';
import type { LoginRequest, LoginResponse, User, ApiResponse } from '../../types';

export const authApi = api.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation<ApiResponse<LoginResponse>, LoginRequest>({
            query: (credentials) => ({
                url: '/auth/login',
                method: 'POST',
                body: credentials,
            }),
            invalidatesTags: ['User'],
        }),

        logout: builder.mutation<ApiResponse<void>, void>({
            query: () => ({
                url: '/auth/logout',
                method: 'POST',
            }),
        }),

        getProfile: builder.query<ApiResponse<User>, void>({
            query: () => '/auth/me',
            providesTags: ['User'],
        }),

        resetPassword: builder.mutation<ApiResponse<void>, { currentPassword: string; newPassword: string }>({
            query: (data) => ({
                url: '/auth/reset-password',
                method: 'POST',
                body: data,
            }),
        }),
    }),
});

export const {
    useLoginMutation,
    useLogoutMutation,
    useGetProfileQuery,
    useResetPasswordMutation,
} = authApi;
