import api from './baseApi';
import type { Salary, Payslip, ApiResponse } from '../../types';

interface SalaryListResponse {
    salaries: (Salary & { employee: { firstName: string; lastName: string; department: string; designation: string; user: { employeeId: string; email: string } } })[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

interface UpdateSalaryRequest {
    monthlyWage: number;
    components?: {
        basic?: number;
        hra?: number;
        da?: number;
        specialAllowance?: number;
        bonus?: number;
    };
    pfRate?: number;
    taxDeduction?: number;
}

export const salaryApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getMySalary: builder.query<ApiResponse<Salary | null>, void>({
            query: () => '/salary/me',
            providesTags: ['Salary'],
        }),

        getMyPayslip: builder.query<ApiResponse<Payslip>, { month?: number; year?: number }>({
            query: ({ month, year }) => {
                let url = '/salary/me/payslip';
                const params = [];
                if (month) params.push(`month=${month}`);
                if (year) params.push(`year=${year}`);
                if (params.length) url += `?${params.join('&')}`;
                return url;
            },
            providesTags: ['Salary'],
        }),

        getAllSalaries: builder.query<ApiResponse<SalaryListResponse>, { page?: number }>({
            query: ({ page = 1 }) => `/salary/all?page=${page}`,
            providesTags: ['Salary'],
        }),

        getSalaryByEmployeeId: builder.query<ApiResponse<{ employee: any; salary: Salary | null }>, string>({
            query: (empId) => `/salary/${empId}`,
            providesTags: ['Salary'],
        }),

        updateSalary: builder.mutation<ApiResponse<Salary>, { empId: string; data: UpdateSalaryRequest }>({
            query: ({ empId, data }) => ({
                url: `/salary/${empId}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Salary'],
        }),

        getPayslipByEmployeeId: builder.query<ApiResponse<Payslip>, { empId: string; month?: number; year?: number }>({
            query: ({ empId, month, year }) => {
                let url = `/salary/${empId}/payslip`;
                const params = [];
                if (month) params.push(`month=${month}`);
                if (year) params.push(`year=${year}`);
                if (params.length) url += `?${params.join('&')}`;
                return url;
            },
            providesTags: ['Salary'],
        }),
    }),
});

export const {
    useGetMySalaryQuery,
    useGetMyPayslipQuery,
    useGetAllSalariesQuery,
    useGetSalaryByEmployeeIdQuery,
    useUpdateSalaryMutation,
    useGetPayslipByEmployeeIdQuery,
} = salaryApi;
