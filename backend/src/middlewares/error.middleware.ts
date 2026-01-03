import { Request, Response, NextFunction } from 'express';
import { serverErrorResponse } from '../utils/response';
import config from '../config';

export interface AppError extends Error {
    statusCode?: number;
    isOperational?: boolean;
}

export function errorMiddleware(
    err: AppError,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    console.error('Error:', err);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';
    const errorDetails = config.nodeEnv === 'development' ? err.stack : undefined;

    serverErrorResponse(res, message, errorDetails);
}

export function notFoundMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
}

export default errorMiddleware;
