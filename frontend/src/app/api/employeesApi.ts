import api from './baseApi';
import type { User, Employee, ApiResponse } from '../../types';

interface EmployeeListResponse {
    employees: (User & { employee: Employee })[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

interface CreateEmployeeRequest {
    email: string;
    password: string;
    role: string;
    firstName: string;
    lastName: string;
    company: string;
    department: string;
    designation: string;
    phone?: string;
    dateOfJoining: string;
}

export const employeesApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getEmployees: builder.query<ApiResponse<EmployeeListResponse>, { page?: number; search?: string; department?: string }>({
            query: ({ page = 1, search, department }) => {
                let url = `/employees?page=${page}`;
                if (search) url += `&search=${encodeURIComponent(search)}`;
                if (department) url += `&department=${encodeURIComponent(department)}`;
                return url;
            },
            providesTags: ['Employees'],
        }),

        getEmployeeById: builder.query<ApiResponse<User & { employee: Employee }>, string>({
            query: (id) => `/employees/${id}`,
            providesTags: ['Employees'],
        }),

        createEmployee: builder.mutation<ApiResponse<User & { employee: Employee }>, CreateEmployeeRequest>({
            query: (data) => ({
                url: '/employees',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Employees'],
        }),

        updateEmployee: builder.mutation<ApiResponse<User & { employee: Employee }>, { id: string; data: Partial<Employee> & { isActive?: boolean } }>({
            query: ({ id, data }) => ({
                url: `/employees/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Employees'],
        }),

        deleteEmployee: builder.mutation<ApiResponse<void>, string>({
            query: (id) => ({
                url: `/employees/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Employees'],
        }),

        getDepartments: builder.query<ApiResponse<string[]>, void>({
            query: () => '/employees/departments',
        }),
    }),
});

export const {
    useGetEmployeesQuery,
    useGetEmployeeByIdQuery,
    useCreateEmployeeMutation,
    useUpdateEmployeeMutation,
    useDeleteEmployeeMutation,
    useGetDepartmentsQuery,
} = employeesApi;
