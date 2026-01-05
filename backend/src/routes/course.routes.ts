import { Router } from 'express';
import { getCourses, updateCourseEnabled } from '../controllers/course.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getCourses);
router.patch('/:courseId/enabled', authenticate, updateCourseEnabled);

export default router;
