import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { User } from '../models/User';
import { ApiResponse } from '../utils/apiResponse';

export class AdminController {
  /**
   * GET /api/admin/dashboard
   * System-wide statistics for Administrators
   */
  static async getAdminDashboard(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        return ApiResponse.forbidden(res, 'Administrator access required');
      }

      const totalUsers = await User.countDocuments();
      const usersByRole = {
        users: await User.countDocuments({ role: 'USER' }),
        organizers: await User.countDocuments({ role: 'ORGANIZER' }),
        admins: await User.countDocuments({ role: 'ADMIN' })
      };

      const totalEvents = await Event.countDocuments();
      const upcomingEvents = await Event.countDocuments({ status: { $in: ['UPCOMING', 'ONGOING'] } });
      const completedEvents = await Event.countDocuments({ status: 'COMPLETED' });
      const cancelledEvents = await Event.countDocuments({ status: 'CANCELLED' });

      const totalRegistrations = await Registration.countDocuments({ status: 'REGISTERED' });
      const cancelledRegistrations = await Registration.countDocuments({ status: 'CANCELLED' });

      const recentEvents = await Event.find()
        .populate('organizer', 'name email')
        .sort({ createdAt: -1 })
        .limit(5);

      const recentUsers = await User.find()
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(5);

      return ApiResponse.success(
        res,
        {
          users: {
            total: totalUsers,
            byRole: usersByRole,
            recent: recentUsers
          },
          events: {
            total: totalEvents,
            upcoming: upcomingEvents,
            completed: completedEvents,
            cancelled: cancelledEvents,
            recent: recentEvents
          },
          registrations: {
            active: totalRegistrations,
            cancelled: cancelledRegistrations,
            total: totalRegistrations + cancelledRegistrations
          }
        },
        'Admin dashboard metrics retrieved'
      );
    } catch (error: any) {
      console.error('[AdminController.getAdminDashboard] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve admin dashboard', 500);
    }
  }

  /**
   * GET /api/admin/users
   * List all users
   */
  static async getAllUsers(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        return ApiResponse.forbidden(res, 'Administrator access required');
      }

      const users = await User.find().select('-password').sort({ createdAt: -1 });

      return ApiResponse.success(res, { users, total: users.length }, 'All users retrieved');
    } catch (error: any) {
      console.error('[AdminController.getAllUsers] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve users', 500);
    }
  }
}
