import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { User, IUser } from '../models/User';
import { ApiResponse } from '../utils/apiResponse';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  jwtPayload?: JwtPayload;
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.unauthorized(res, 'Authentication token missing or malformed');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return ApiResponse.unauthorized(res, 'Authentication token missing');
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return ApiResponse.unauthorized(res, 'User account no longer exists');
    }

    req.user = user;
    req.jwtPayload = decoded;
    return next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Token has expired. Please log in again.');
    }
    return ApiResponse.unauthorized(res, 'Invalid authentication token');
  }
};

// Optional auth for public routes where user-specific status is enriched if logged in
export const optionalAuthMiddleware = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.userId).select('-password');
        if (user) {
          req.user = user;
          req.jwtPayload = decoded;
        }
      }
    }
  } catch {
    // Ignore errors for optional authentication
  }
  return next();
};
