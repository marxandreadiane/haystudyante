import { PrismaClient } from '@prisma/client';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskFilters,
  DashboardStats,
} from '../types/task.types';
import CanvasService from './canvas.service';

const prisma = new PrismaClient();

class TaskService {
  /**
   * Get all tasks for a user with optional filters
   */
  async getTasks(userId: string, filters?: TaskFilters) {
    const where: any = { userId };

    if (filters?.courseId) {
      where.courseId = filters.courseId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.source) {
      where.source = filters.source;
    }

    if (filters?.startDate || filters?.endDate) {
      where.dueDate = {};
      if (filters.startDate) {
        where.dueDate.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.dueDate.lte = filters.endDate;
      }
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        course: true,
      },
      orderBy: {
        dueDate: 'asc',
      },
    });

    // Update overdue tasks
    const now = new Date();
    for (const task of tasks) {
      if (
        task.dueDate < now &&
        task.status !== 'SUBMITTED' &&
        task.status !== 'OVERDUE'
      ) {
        await prisma.task.update({
          where: { id: task.id },
          data: { status: 'OVERDUE' },
        });
        task.status = 'OVERDUE';
      }
    }

    return tasks;
  }

  /**
   * Get a single task by ID
   */
  async getTaskById(taskId: string, userId: string) {
    const task = await prisma.task.findFirst({
      where: { id: taskId, userId },
      include: { course: true },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  /**
   * Create a manual task
   */
  async createTask(userId: string, data: CreateTaskDto) {
    const task = await prisma.task.create({
      data: {
        ...data,
        userId,
        source: 'MANUAL',
      },
      include: { course: true },
    });

    return task;
  }

  /**
   * Update a task
   */
  async updateTask(taskId: string, userId: string, data: UpdateTaskDto) {
    const task = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data,
      include: { course: true },
    });

    return updatedTask;
  }

  /**
   * Delete a task
   */
  async deleteTask(taskId: string, userId: string) {
    const task = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Only allow deletion of manual tasks
    if (task.source === 'CANVAS') {
      throw new Error('Cannot delete Canvas tasks');
    }

    await prisma.task.delete({
      where: { id: taskId },
    });
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(userId: string): Promise<DashboardStats> {
    const now = new Date();
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);

    const weekEnd = new Date(now);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const [dueToday, dueThisWeek, overdue, total] = await Promise.all([
      prisma.task.count({
        where: {
          userId,
          dueDate: { gte: now, lte: todayEnd },
          status: { not: 'SUBMITTED' },
        },
      }),
      prisma.task.count({
        where: {
          userId,
          dueDate: { gte: now, lte: weekEnd },
          status: { not: 'SUBMITTED' },
        },
      }),
      prisma.task.count({
        where: {
          userId,
          dueDate: { lt: now },
          status: { notIn: ['SUBMITTED', 'OVERDUE'] },
        },
      }),
      prisma.task.count({
        where: { userId },
      }),
    ]);

    return {
      dueToday,
      dueThisWeek,
      overdue,
      total,
    };
  }

  /**
   * Sync tasks from Canvas LMS
   */
  async syncCanvasTasks(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user?.canvasToken) {
      throw new Error('Canvas token not configured');
    }

    const canvasService = new CanvasService(user.canvasToken);

    // Fetch courses and sync
    const canvasCourses = await canvasService.getCourses();

    for (const canvasCourse of canvasCourses) {
      await prisma.course.upsert({
        where: { canvasId: String(canvasCourse.id) },
        update: {
          name: canvasCourse.name,
          code: canvasCourse.course_code,
        },
        create: {
          name: canvasCourse.name,
          code: canvasCourse.course_code,
          canvasId: String(canvasCourse.id),
          userId,
        },
      });
    }

    // Fetch and sync assignments
    const assignments = await canvasService.getAllAssignments();

    let syncedCount = 0;
    for (const assignment of assignments) {
      if (!assignment.due_at) continue; // Skip assignments without due dates

      const course = await prisma.course.findUnique({
        where: { canvasId: String(assignment.course_id) },
      });

      if (!course || !course.isEnabled) continue; // Skip disabled courses

      const status = canvasService.canvasStatusToTaskStatus(
        assignment.submission?.workflow_state
      );

      // Check if task already exists
      const existingTask = await prisma.task.findUnique({
        where: { canvasId: String(assignment.id) },
      });

      // Prepare update data - preserve status unless Canvas shows it's submitted
      const updateData: any = {
        title: assignment.name || 'Untitled Assignment',
        description: assignment.description || null,
        dueDate: new Date(assignment.due_at),
        points: assignment.points_possible || null,
        canvasUrl: assignment.html_url || null,
      };

      // Only update status if Canvas shows it's submitted/graded, or if there's no existing task
      if (!existingTask || status === 'SUBMITTED') {
        updateData.status = status as any;
      }

      await prisma.task.upsert({
        where: { canvasId: String(assignment.id) },
        update: updateData,
        create: {
          title: assignment.name || 'Untitled Assignment',
          description: assignment.description || null,
          dueDate: new Date(assignment.due_at),
          status: status as any,
          source: 'CANVAS',
          canvasId: String(assignment.id),
          canvasUrl: assignment.html_url || null,
          points: assignment.points_possible || null,
          courseId: course.id,
          userId,
        },
      });
      syncedCount++;
    }

    return { success: true, synced: syncedCount };
  }

  /**
   * Clear all Canvas-synced tasks
   */
  async clearCanvasTasks(userId: string) {
    const result = await prisma.task.deleteMany({
      where: {
        userId,
        source: 'CANVAS',
      },
    });

    return { success: true, deleted: result.count };
  }
}

export default new TaskService();
