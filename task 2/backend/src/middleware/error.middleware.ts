import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse';

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): any => {
  console.error('[Error Middleware]:', err);

  // Mongoose duplicate key error (E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message = field === 'user' || field === 'event'
      ? 'You have already registered for this event'
      : `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    return ApiResponse.conflict(res, message);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e: any) => e.message);
    return ApiResponse.error(res, messages.join(', '), 400);
  }

  // Mongoose CastError (e.g. invalid ObjectId)
  if (err.name === 'CastError') {
    return ApiResponse.notFound(res, `Invalid resource identifier: ${err.value}`);
  }

  // JSON parse error
  if (err instanceof SyntaxError && 'body' in err) {
    return ApiResponse.error(res, 'Malformed JSON payload', 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return ApiResponse.error(res, message, statusCode);
};

export const notFoundHandler = (_req: Request, res: Response): any => {
  return ApiResponse.notFound(res, 'Requested API endpoint does not exist');
};
