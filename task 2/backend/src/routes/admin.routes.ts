import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

// Apply auth and admin role requirements to all admin routes
router.use(authMiddleware, requireRole('ADMIN'));

// GET /api/admin/dashboard
router.get('/dashboard', AdminController.getAdminDashboard);

// GET /api/admin/users
router.get('/users', AdminController.getAllUsers);

export default router;
