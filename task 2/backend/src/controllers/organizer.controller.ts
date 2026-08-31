import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { ApiResponse } from '../utils/apiResponse';
import mongoose from 'mongoose';

export class OrganizerController {
  /**
   * GET /api/organizer/dashboard
   * Basic stats: totalEvents, upcomingEvents, totalRegistrations, availableSeats, cancelledEvents
   */
  static async getOrganizerDashboard(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      // Filter events by organizer unless user is ADMIN
      const eventFilter: any = req.user.role === 'ADMIN' ? {} : { organizer: req.user._id };

      const events = await Event.find(eventFilter);
      const eventIds = events.map((e) => e._id);

      const totalEvents = events.length;
      const cancelledEvents = events.filter((e) => e.status === 'CANCELLED').length;
      const upcomingEvents = events.filter(
        (e) => e.status === 'UPCOMING' || e.status === 'ONGOING'
      ).length;

      const totalRegistrations = events.reduce((sum, e) => sum + (e.registrationCount || 0), 0);
      const totalCapacity = events.reduce((sum, e) => sum + (e.capacity || 0), 0);
      const availableSeats = Math.max(0, totalCapacity - totalRegistrations);

      // Fetch recent 5 registrations for organizer's events
      const recentRegistrations = await Registration.find({
        event: { $in: eventIds },
        status: 'REGISTERED'
      })
        .populate('user', 'name email')
        .populate('event', 'title date venue')
        .sort({ registrationDate: -1 })
        .limit(5);

      return ApiResponse.success(
        res,
        {
          stats: {
            totalEvents,
            upcomingEvents,
            totalRegistrations,
            availableSeats,
            cancelledEvents
          },
          recentRegistrations
        },
        'Organizer dashboard data retrieved'
      );
    } catch (error: any) {
      console.error('[OrganizerController.getOrganizerDashboard] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve dashboard stats', 500);
    }
  }

  /**
   * GET /api/organizer/events
   * Return events created by current organizer
   */
  static async getOrganizerEvents(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      const filter: any = req.user.role === 'ADMIN' ? {} : { organizer: req.user._id };

      const events = await Event.find(filter)
        .populate('organizer', 'name email')
        .sort({ createdAt: -1 });

      return ApiResponse.success(
        res,
        { events, total: events.length },
        'Organizer events retrieved successfully'
      );
    } catch (error: any) {
      console.error('[OrganizerController.getOrganizerEvents] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve events', 500);
    }
  }

  /**
   * GET /api/organizer/events/:eventId/registrations
   * Return all users registered for a particular event
   */
  static async getEventRegistrations(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      const { eventId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(eventId)) {
        return ApiResponse.notFound(res, 'Invalid event ID format');
      }

      const event = await Event.findById(eventId);
      if (!event) {
        return ApiResponse.notFound(res, 'Event not found');
      }

      // Check authorization (admin or event owner)
      if (
        req.user.role !== 'ADMIN' &&
        event.organizer.toString() !== req.user._id.toString()
      ) {
        return ApiResponse.forbidden(
          res,
          'You are not authorized to view registrations for this event'
        );
      }

      const registrations = await Registration.find({ event: event._id })
        .populate('user', 'name email role createdAt')
        .sort({ registrationDate: -1 });

      return ApiResponse.success(
        res,
        {
          event: {
            _id: event._id,
            title: event.title,
            date: event.date,
            venue: event.venue,
            capacity: event.capacity,
            registrationCount: event.registrationCount,
            availableSeats: Math.max(0, event.capacity - event.registrationCount)
          },
          registrations,
          total: registrations.length
        },
        'Event attendee registrations retrieved successfully'
      );
    } catch (error: any) {
      console.error('[OrganizerController.getEventRegistrations] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve registrations', 500);
    }
  }
}
