import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { ApiResponse } from '../utils/apiResponse';
import mongoose from 'mongoose';

export class RegistrationController {
  /**
   * Helper to check if event date/time has passed
   */
  private static isEventPast(eventDateStr: string, endTimeStr?: string): boolean {
    try {
      const now = new Date();
      // eventDate is YYYY-MM-DD
      const dateParts = eventDateStr.split('-');
      if (dateParts.length === 3) {
        const year = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1;
        const day = parseInt(dateParts[2], 10);
        
        let hours = 23;
        let minutes = 59;
        if (endTimeStr && endTimeStr.includes(':')) {
          const timeParts = endTimeStr.split(':');
          hours = parseInt(timeParts[0], 10);
          minutes = parseInt(timeParts[1], 10);
        }
        
        const eventEnd = new Date(year, month, day, hours, minutes, 0);
        return now > eventEnd;
      }
      return new Date(eventDateStr) < now;
    } catch {
      return false;
    }
  }

  /**
   * POST /api/events/:eventId/register
   * Register the current user for an event
   */
  static async registerForEvent(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'You must be logged in to register for an event');
      }

      const { eventId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(eventId)) {
        return ApiResponse.notFound(res, 'Invalid event ID format');
      }

      const event = await Event.findById(eventId);
      if (!event) {
        return ApiResponse.notFound(res, 'Event not found');
      }

      // Check if event is cancelled
      if (event.status === 'CANCELLED') {
        return ApiResponse.error(
          res,
          'Registration failed: This event has been cancelled by the organizer',
          400
        );
      }

      // Check if event has already completed or passed
      if (
        event.status === 'COMPLETED' ||
        RegistrationController.isEventPast(event.date, event.endTime)
      ) {
        return ApiResponse.error(
          res,
          'Registration closed: This event has already taken place or completed',
          400
        );
      }

      // Check if user is already registered
      const existingRegistration = await Registration.findOne({
        user: req.user._id,
        event: event._id
      });

      if (existingRegistration && existingRegistration.status === 'REGISTERED') {
        return ApiResponse.conflict(
          res,
          'You are already registered for this event'
        );
      }

      // Check capacity
      if (event.registrationCount >= event.capacity) {
        return ApiResponse.error(
          res,
          'Registration full: Event has reached maximum capacity',
          400
        );
      }

      let registrationDoc;

      if (existingRegistration && existingRegistration.status === 'CANCELLED') {
        // Reactivate registration
        existingRegistration.status = 'REGISTERED';
        existingRegistration.registrationDate = new Date();
        registrationDoc = await existingRegistration.save();
      } else {
        // Create new registration (guaranteed unique by compound index)
        registrationDoc = await Registration.create({
          user: req.user._id,
          event: event._id,
          registrationDate: new Date(),
          status: 'REGISTERED'
        });
      }

      // Atomically increment registrationCount
      await Event.findByIdAndUpdate(event._id, {
        $inc: { registrationCount: 1 }
      });

      const populatedRegistration = await Registration.findById(registrationDoc._id)
        .populate('user', 'name email role')
        .populate({
          path: 'event',
          populate: { path: 'organizer', select: 'name email' }
        });

      return ApiResponse.created(
        res,
        {
          registration: populatedRegistration
        },
        'Registration successful! See you at the event.'
      );
    } catch (error: any) {
      console.error('[RegistrationController.registerForEvent] Error:', error);
      if (error.code === 11000) {
        return ApiResponse.conflict(res, 'You are already registered for this event');
      }
      return ApiResponse.error(res, error.message || 'Registration failed', 500);
    }
  }

  /**
   * DELETE /api/events/:eventId/register
   * Cancel user's registration for an event
   */
  static async cancelRegistration(req: AuthenticatedRequest, res: Response): Promise<any> {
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

      // Find active registration
      const registration = await Registration.findOne({
        user: req.user._id,
        event: event._id,
        status: 'REGISTERED'
      });

      if (!registration) {
        return ApiResponse.notFound(res, 'No active registration found for this event');
      }

      // Check if event has already passed
      if (RegistrationController.isEventPast(event.date, event.endTime)) {
        return ApiResponse.error(
          res,
          'Cannot cancel registration for an event that has already ended',
          400
        );
      }

      // Update registration status
      registration.status = 'CANCELLED';
      await registration.save();

      // Decrement event registration count
      await Event.findByIdAndUpdate(event._id, {
        $inc: { registrationCount: -1 }
      });

      return ApiResponse.success(
        res,
        { registration },
        'Registration cancelled successfully'
      );
    } catch (error: any) {
      console.error('[RegistrationController.cancelRegistration] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to cancel registration', 500);
    }
  }

  /**
   * GET /api/registrations/my
   * Get all registrations for current logged-in user, organized by status & date
   */
  static async getMyRegistrations(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      const registrations = await Registration.find({ user: req.user._id })
        .populate({
          path: 'event',
          populate: { path: 'organizer', select: 'name email' }
        })
        .sort({ registrationDate: -1 });

      const upcoming: any[] = [];
      const past: any[] = [];
      const cancelled: any[] = [];

      registrations.forEach((reg) => {
        const event = reg.event as any;
        if (!event) return;

        if (reg.status === 'CANCELLED') {
          cancelled.push(reg);
        } else if (
          event.status === 'COMPLETED' ||
          RegistrationController.isEventPast(event.date, event.endTime)
        ) {
          past.push(reg);
        } else {
          upcoming.push(reg);
        }
      });

      return ApiResponse.success(
        res,
        {
          upcoming,
          past,
          cancelled,
          total: registrations.length
        },
        'User registrations retrieved successfully'
      );
    } catch (error: any) {
      console.error('[RegistrationController.getMyRegistrations] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve registrations', 500);
    }
  }

  /**
   * GET /api/events/:eventId/registration-status
   * Check if current user is registered for specific event
   */
  static async getRegistrationStatus(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.success(
          res,
          { registered: false, status: null, registration: null },
          'Not logged in'
        );
      }

      const { eventId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(eventId)) {
        return ApiResponse.notFound(res, 'Invalid event ID format');
      }

      const registration = await Registration.findOne({
        user: req.user._id,
        event: eventId
      });

      if (!registration) {
        return ApiResponse.success(
          res,
          { registered: false, status: null, registration: null },
          'No registration record'
        );
      }

      return ApiResponse.success(
        res,
        {
          registered: registration.status === 'REGISTERED',
          status: registration.status,
          registration
        },
        'Registration status checked'
      );
    } catch (error: any) {
      console.error('[RegistrationController.getRegistrationStatus] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to check registration status', 500);
    }
  }
}
