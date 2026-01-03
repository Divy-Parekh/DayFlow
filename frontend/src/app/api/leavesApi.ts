import api from './baseApi';
import type { Leave, LeaveBalance, ApiResponse } from '../../types';

interface LeaveListResponse {
    leaves: Leave[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

interface CreateLeaveRequest {
    type: string;
    startDate: string;
    endDate: string;
    reason?: string;
}

export const leavesApi = api.injectEndpoints({
    endpoints: (builder) => ({
        createLeave: builder.mutation<ApiResponse<Leave>, CreateLeaveRequest>({
            query: (data) => ({
                url: '/leaves',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Leaves'],
        }),

        getMyLeaves: builder.query<ApiResponse<LeaveListResponse>, { page?: number; status?: string }>({
            query: ({ page = 1, status }) => {
                let url = `/leaves/me?page=${page}`;
                if (status) url += `&status=${status}`;
                return url;
            },
            providesTags: ['Leaves'],
        }),

        getLeaveBalance: builder.query<ApiResponse<LeaveBalance>, { year?: number }>({
            query: ({ year }) => {
                let url = '/leaves/me/balance';
                if (year) url += `?year=${year}`;
                return url;
            },
            providesTags: ['Leaves'],
        }),

        cancelLeave: builder.mutation<ApiResponse<void>, string>({
            query: (id) => ({
                url: `/leaves/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Leaves'],
        }),

        getAllLeaves: builder.query<ApiResponse<LeaveListResponse>, { page?: number; status?: string; department?: string }>({
            query: ({ page = 1, status, department }) => {
                let url = `/leaves/all?page=${page}`;
                if (status) url += `&status=${status}`;
                if (department) url += `&department=${encodeURIComponent(department)}`;
                return url;
            },
            providesTags: ['Leaves'],
        }),

        approveLeave: builder.mutation<ApiResponse<Leave>, { id: string; remarks?: string }>({
            query: ({ id, remarks }) => ({
                url: `/leaves/${id}/approve`,
                method: 'PUT',
                body: { remarks },
            }),
            invalidatesTags: ['Leaves'],
        }),

        rejectLeave: builder.mutation<ApiResponse<Leave>, { id: string; remarks?: string }>({
            query: ({ id, remarks }) => ({
                url: `/leaves/${id}/reject`,
                method: 'PUT',
                body: { remarks },
            }),
            invalidatesTags: ['Leaves'],
        }),
    }),
});

export const {
    useCreateLeaveMutation,
    useGetMyLeavesQuery,
    useGetLeaveBalanceQuery,
    useCancelLeaveMutation,
    useGetAllLeavesQuery,
    useApproveLeaveMutation,
    useRejectLeaveMutation,
} = leavesApi;
