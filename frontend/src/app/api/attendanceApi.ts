import api from './baseApi';
import type { Attendance, AttendanceSummary, ApiResponse } from '../../types';

interface AttendanceListResponse {
    attendance: Attendance[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export const attendanceApi = api.injectEndpoints({
    endpoints: (builder) => ({
        checkIn: builder.mutation<ApiResponse<Attendance>, { notes?: string } | void>({
            query: (data) => ({
                url: '/attendance/check-in',
                method: 'POST',
                body: data || {},
            }),
            invalidatesTags: ['Attendance'],
        }),

        checkOut: builder.mutation<ApiResponse<Attendance>, { notes?: string } | void>({
            query: (data) => ({
                url: '/attendance/check-out',
                method: 'POST',
                body: data || {},
            }),
            invalidatesTags: ['Attendance'],
        }),

        startBreak: builder.mutation<ApiResponse<Attendance>, void>({
            query: () => ({
                url: '/attendance/break',
                method: 'POST',
            }),
            invalidatesTags: ['Attendance'],
        }),

        getMyAttendance: builder.query<ApiResponse<AttendanceListResponse>, { page?: number; startDate?: string; endDate?: string, limit?: number }>({
            query: ({ page = 1, startDate, endDate, limit = 30 }) => {
                let url = `/attendance/me?page=${page}&limit=${limit}`;
                if (startDate) url += `&startDate=${startDate}`;
                if (endDate) url += `&endDate=${endDate}`;
                return url;
            },
            providesTags: ['Attendance'],
        }),

        getTodayAttendance: builder.query<ApiResponse<Attendance | null>, void>({
            query: () => '/attendance/me/today',
            providesTags: ['Attendance'],
        }),

        getAttendanceSummary: builder.query<ApiResponse<AttendanceSummary>, { month?: number; year?: number }>({
            query: ({ month, year }) => {
                let url = '/attendance/me/summary';
                const params = [];
                if (month) params.push(`month=${month}`);
                if (year) params.push(`year=${year}`);
                if (params.length) url += `?${params.join('&')}`;
                return url;
            },
            providesTags: ['Attendance'],
        }),

        getAllAttendance: builder.query<ApiResponse<AttendanceListResponse>, { page?: number; date?: string; department?: string }>({
            query: ({ page = 1, date, department }) => {
                let url = `/attendance/all?page=${page}`;
                if (date) url += `&date=${date}`;
                if (department) url += `&department=${encodeURIComponent(department)}`;
                return url;
            },
            providesTags: ['Attendance'],
        }),
    }),
});

export const {
    useCheckInMutation,
    useCheckOutMutation,
    useStartBreakMutation,
    useGetMyAttendanceQuery,
    useGetTodayAttendanceQuery,
    useGetAttendanceSummaryQuery,
    useGetAllAttendanceQuery,
} = attendanceApi;
