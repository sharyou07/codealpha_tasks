import { Router } from 'express';
import { OrganizerController } from '../controllers/organizer.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

// Apply auth and role requirements to all organizer routes
router.use(authMiddleware, requireRole('ORGANIZER', 'ADMIN'));

// GET /api/organizer/dashboard
router.get('/dashboard', OrganizerController.getOrganizerDashboard);

// GET /api/organizer/events
router.get('/events', OrganizerController.getOrganizerEvents);

// GET /api/organizer/events/:eventId/registrations
router.get('/events/:eventId/registrations', OrganizerController.getEventRegistrations);

export default router;
