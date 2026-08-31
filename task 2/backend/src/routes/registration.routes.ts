import { Router } from 'express';
import { RegistrationController } from '../controllers/registration.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// GET /api/registrations/my - returns upcoming, past, and cancelled registrations for current user
router.get('/my', authMiddleware, RegistrationController.getMyRegistrations);

export default router;
