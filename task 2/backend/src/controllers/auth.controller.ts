import { Request, Response } from 'express';
import { User, IUser, UserRole } from '../models/User';
import { generateToken } from '../utils/jwt';
import { ApiResponse } from '../utils/apiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class AuthController {
  /**
   * POST /api/auth/register
   * Register a new user account
   */
  static async register(req: Request, res: Response): Promise<any> {
    try {
      const { name, email, password, role } = req.body;

      // Check if email already exists
      const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
      if (existingUser) {
        return ApiResponse.conflict(res, 'An account with this email address already exists');
      }

      // Default role to USER unless specified and valid
      const assignedRole: UserRole = ['USER', 'ORGANIZER', 'ADMIN'].includes(role)
        ? role
        : 'USER';

      const user: IUser = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: assignedRole
      });

      const token = generateToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name
      });

      return ApiResponse.created(
        res,
        {
          user: user.toJSON(),
          token
        },
        'Registration successful! Welcome to the Event Platform.'
      );
    } catch (error: any) {
      console.error('[AuthController.register] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to register user', 500);
    }
  }

  /**
   * POST /api/auth/login
   * Authenticate user & issue JWT
   */
  static async login(req: Request, res: Response): Promise<any> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return ApiResponse.error(res, 'Email and password are required', 400);
      }

      // Find user and include password for comparison
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return ApiResponse.unauthorized(res, 'Invalid email or password');
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return ApiResponse.unauthorized(res, 'Invalid email or password');
      }

      const token = generateToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name
      });

      return ApiResponse.success(
        res,
        {
          user: user.toJSON(),
          token
        },
        'Login successful'
      );
    } catch (error: any) {
      console.error('[AuthController.login] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to login', 500);
    }
  }

  /**
   * GET /api/auth/me
   * Retrieve current authenticated user profile
   */
  static async getMe(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Not authenticated');
      }
      return ApiResponse.success(res, { user: req.user.toJSON() }, 'User profile retrieved');
    } catch (error: any) {
      console.error('[AuthController.getMe] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve profile', 500);
    }
  }
}
