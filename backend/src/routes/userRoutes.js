import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/signup', UserController.createUser);
router.get('/profile', authenticateToken, UserController.getUserProfile);
router.post('/rewards', authenticateToken, UserController.updateRewards);

export default router;