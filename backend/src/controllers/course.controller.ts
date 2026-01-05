import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const courses = await prisma.course.findMany({
      where: { userId: req.userId! },
      orderBy: { name: 'asc' },
    });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const updateCourseEnabled = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params;
    const { isEnabled } = req.body;

    const course = await prisma.course.findFirst({
      where: { id: courseId, userId: req.userId! },
    });

    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: { isEnabled },
    });

    res.json(updatedCourse);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};
