import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ApiResponse } from '../utils/apiResponse';

export const validateRequest = (req: Request, res: Response, next: NextFunction): any => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map((err) => ({
      field: (err as any).path || (err as any).param,
      message: err.msg
    }));
    return ApiResponse.error(res, 'Validation failed', 400, errorDetails);
  }
  return next();
};
