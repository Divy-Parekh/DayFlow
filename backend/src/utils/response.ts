import { Response } from 'express';

export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
}

export function successResponse<T>(
    res: Response,
    message: string,
    data?: T,
    statusCode: number = 200
): Response {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
}

export function errorResponse(
    res: Response,
    message: string,
    statusCode: number = 400,
    error?: string
): Response {
    return res.status(statusCode).json({
        success: false,
        message,
        error,
    });
}

export function createdResponse<T>(
    res: Response,
    message: string,
    data?: T
): Response {
    return successResponse(res, message, data, 201);
}

export function notFoundResponse(
    res: Response,
    message: string = 'Resource not found'
): Response {
    return errorResponse(res, message, 404);
}

export function unauthorizedResponse(
    res: Response,
    message: string = 'Unauthorized'
): Response {
    return errorResponse(res, message, 401);
}

export function forbiddenResponse(
    res: Response,
    message: string = 'Access forbidden'
): Response {
    return errorResponse(res, message, 403);
}

export function serverErrorResponse(
    res: Response,
    message: string = 'Internal server error',
    error?: string
): Response {
    return errorResponse(res, message, 500, error);
}
