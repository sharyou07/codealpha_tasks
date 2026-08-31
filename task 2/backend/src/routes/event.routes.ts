import { Router } from 'express';
import { body, query } from 'express-validator';
import { EventController } from '../controllers/event.controller';
import { RegistrationController } from '../controllers/registration.controller';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validateRequest } from '../middleware/validate.middleware';

const router = Router();

// Validation for creating/updating events
const eventValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 150 })
    .withMessage('Title must be between 3 and 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters long'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required'),
  body('date')
    .trim()
    .notEmpty()
    .withMessage('Date is required'),
  body('startTime')
    .trim()
    .notEmpty()
    .withMessage('Start time is required'),
  body('endTime')
    .trim()
    .notEmpty()
    .withMessage('End time is required'),
  body('venue')
    .trim()
    .notEmpty()
    .withMessage('Venue is required'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('capacity')
    .notEmpty()
    .withMessage('Capacity is required')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer of at least 1'),
  body('image')
    .optional()
    .isString(),
  body('status')
    .optional()
    .isIn(['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'])
    .withMessage('Status must be UPCOMING, ONGOING, COMPLETED, or CANCELLED')
];

// Public / Authenticated Routes for Events
router.get('/', EventController.getAllEvents);
router.get('/:id', optionalAuthMiddleware, EventController.getEventById);

// Protected: Organizer & Admin routes
router.post(
  '/',
  authMiddleware,
  requireRole('ORGANIZER', 'ADMIN'),
  eventValidation,
  validateRequest,
  EventController.createEvent
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('ORGANIZER', 'ADMIN'),
  eventValidation,
  validateRequest,
  EventController.updateEvent
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('ORGANIZER', 'ADMIN'),
  EventController.deleteEvent
);

// Registration actions scoped to event
router.post(
  '/:eventId/register',
  authMiddleware,
  RegistrationController.registerForEvent
);

router.delete(
  '/:eventId/register',
  authMiddleware,
  RegistrationController.cancelRegistration
);

router.get(
  '/:eventId/registration-status',
  authMiddleware,
  RegistrationController.getRegistrationStatus
);

export default router;
