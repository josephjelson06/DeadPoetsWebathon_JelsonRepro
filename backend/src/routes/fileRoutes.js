import { Router } from 'express';
import { FileController } from '../controllers/fileController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Apply authentication to all file routes
router.use(authenticateToken);

router.post('/upload', FileController.uploadMiddleware, FileController.uploadFile);
router.get('/:fileId', FileController.getFile);
router.get('/', FileController.listFiles);
router.get('/versions/:fileName', FileController.getFileVersions);

export default router;