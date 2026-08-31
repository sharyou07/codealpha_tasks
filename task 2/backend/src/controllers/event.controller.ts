import { Request, Response } from 'express';
import { Event, IEvent } from '../models/Event';
import { Registration } from '../models/Registration';
import { ApiResponse } from '../utils/apiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import mongoose from 'mongoose';

export class EventController {
  /**
   * GET /api/events
   * Get all events with search, category, date, and status filtering + pagination
   */
  static async getAllEvents(req: Request, res: Response): Promise<any> {
    try {
      const {
        search,
        q,
        category,
        date,
        status,
        sortBy = 'date',
        sortOrder = 'asc',
        page = 1,
        limit = 50
      } = req.query;

      const filter: any = {};
      const searchTerm = (search || q) as string;

      // Text search in title, description, category, or location
      if (searchTerm && searchTerm.trim() !== '') {
        const regex = new RegExp(searchTerm.trim(), 'i');
        filter.$or = [
          { title: { $regex: regex } },
          { description: { $regex: regex } },
          { category: { $regex: regex } },
          { venue: { $regex: regex } },
          { location: { $regex: regex } }
        ];
      }

      // Category filter
      if (category && category !== 'All' && category !== '') {
        filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
      }

      // Date filter (exact match or date onwards)
      if (date && date !== '') {
        filter.date = date as string;
      }

      // Status filter
      if (status && status !== 'All' && status !== '') {
        filter.status = status;
      }

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 50));
      const skip = (pageNum - 1) * limitNum;

      const sortOptions: any = {};
      sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

      const totalEvents = await Event.countDocuments(filter);
      const events = await Event.find(filter)
        .populate('organizer', 'name email role')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum);

      return ApiResponse.success(
        res,
        {
          events,
          pagination: {
            total: totalEvents,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(totalEvents / limitNum)
          }
        },
        'Events retrieved successfully'
      );
    } catch (error: any) {
      console.error('[EventController.getAllEvents] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve events', 500);
    }
  }

  /**
   * GET /api/events/:id
   * Get complete event details, with user registration status if logged in
   */
  static async getEventById(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return ApiResponse.notFound(res, 'Invalid event ID format');
      }

      const event = await Event.findById(id).populate('organizer', 'name email role');
      if (!event) {
        return ApiResponse.notFound(res, 'Event not found');
      }

      let isRegistered = false;
      let registrationStatus: string | null = null;
      let registrationId: string | null = null;

      // If user is authenticated, check their registration
      if (req.user) {
        const registration = await Registration.findOne({
          user: req.user._id,
          event: event._id
        });

        if (registration && registration.status === 'REGISTERED') {
          isRegistered = true;
          registrationStatus = 'REGISTERED';
          registrationId = registration._id.toString();
        } else if (registration && registration.status === 'CANCELLED') {
          registrationStatus = 'CANCELLED';
          registrationId = registration._id.toString();
        }
      }

      const eventData = event.toJSON();

      return ApiResponse.success(
        res,
        {
          ...eventData,
          isRegistered,
          registrationStatus,
          registrationId
        },
        'Event details retrieved successfully'
      );
    } catch (error: any) {
      console.error('[EventController.getEventById] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to retrieve event details', 500);
    }
  }

  /**
   * POST /api/events
   * Protected: ORGANIZER / ADMIN only
   * Create a new event
   */
  static async createEvent(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      const {
        title,
        description,
        category,
        date,
        startTime,
        endTime,
        venue,
        location,
        capacity,
        image,
        status = 'UPCOMING'
      } = req.body;

      const event = await Event.create({
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        date,
        startTime,
        endTime,
        venue: venue.trim(),
        location: location.trim(),
        organizer: req.user._id,
        capacity: Number(capacity),
        registrationCount: 0,
        image: image || '',
        status
      });

      const populatedEvent = await Event.findById(event._id).populate(
        'organizer',
        'name email role'
      );

      return ApiResponse.created(
        res,
        { event: populatedEvent },
        'Event created successfully'
      );
    } catch (error: any) {
      console.error('[EventController.createEvent] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to create event', 500);
    }
  }

  /**
   * PUT /api/events/:id
   * Protected: ORGANIZER / ADMIN
   * Update event details
   */
  static async updateEvent(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return ApiResponse.notFound(res, 'Invalid event ID format');
      }

      const event = await Event.findById(id);
      if (!event) {
        return ApiResponse.notFound(res, 'Event not found');
      }

      // Check ownership unless admin
      if (
        req.user.role !== 'ADMIN' &&
        event.organizer.toString() !== req.user._id.toString()
      ) {
        return ApiResponse.forbidden(
          res,
          'You are not authorized to update this event. Only the event creator or an Admin can modify it.'
        );
      }

      const {
        title,
        description,
        category,
        date,
        startTime,
        endTime,
        venue,
        location,
        capacity,
        image,
        status
      } = req.body;

      if (title !== undefined) event.title = title.trim();
      if (description !== undefined) event.description = description.trim();
      if (category !== undefined) event.category = category.trim();
      if (date !== undefined) event.date = date;
      if (startTime !== undefined) event.startTime = startTime;
      if (endTime !== undefined) event.endTime = endTime;
      if (venue !== undefined) event.venue = venue.trim();
      if (location !== undefined) event.location = location.trim();
      if (image !== undefined) event.image = image;
      if (status !== undefined) event.status = status;

      if (capacity !== undefined) {
        const newCapacity = Number(capacity);
        if (newCapacity < event.registrationCount) {
          return ApiResponse.error(
            res,
            `Capacity (${newCapacity}) cannot be less than current registration count (${event.registrationCount})`,
            400
          );
        }
        event.capacity = newCapacity;
      }

      await event.save();

      const updatedEvent = await Event.findById(event._id).populate(
        'organizer',
        'name email role'
      );

      return ApiResponse.success(
        res,
        { event: updatedEvent },
        'Event updated successfully'
      );
    } catch (error: any) {
      console.error('[EventController.updateEvent] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to update event', 500);
    }
  }

  /**
   * DELETE /api/events/:id
   * Protected: ORGANIZER / ADMIN
   * Soft-cancel or delete an event
   */
  static async deleteEvent(req: AuthenticatedRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return ApiResponse.unauthorized(res, 'Authentication required');
      }

      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return ApiResponse.notFound(res, 'Invalid event ID format');
      }

      const event = await Event.findById(id);
      if (!event) {
        return ApiResponse.notFound(res, 'Event not found');
      }

      // Check ownership unless admin
      if (
        req.user.role !== 'ADMIN' &&
        event.organizer.toString() !== req.user._id.toString()
      ) {
        return ApiResponse.forbidden(
          res,
          'You are not authorized to delete this event.'
        );
      }

      // Soft delete: mark status as CANCELLED
      event.status = 'CANCELLED';
      await event.save();

      return ApiResponse.success(
        res,
        { event },
        'Event has been marked as CANCELLED successfully'
      );
    } catch (error: any) {
      console.error('[EventController.deleteEvent] Error:', error);
      return ApiResponse.error(res, error.message || 'Failed to cancel event', 500);
    }
  }
}
