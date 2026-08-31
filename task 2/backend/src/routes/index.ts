import { Router } from 'express';
import authRoutes from './auth.routes';
import eventRoutes from './event.routes';
import registrationRoutes from './registration.routes';
import organizerRoutes from './organizer.routes';
import adminRoutes from './admin.routes';

const router = Router();

// Healthcheck
router.get('/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Main API sub-routes
router.use('/auth', authRoutes);
router.use('/events', eventRoutes);
router.use('/registrations', registrationRoutes);
router.use('/organizer', organizerRoutes);
router.use('/admin', adminRoutes);

export default router;
