import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    console.error('Error:', err.message || err);
    const status = err.statusCode || 500;
    res.status(status).json({
        message: err.message || 'Internal Server Error',
    });
};
