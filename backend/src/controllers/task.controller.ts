import { Request, Response } from 'express';
import taskService from '../services/task.service';
import { CreateTaskDto, UpdateTaskDto } from '../types/task.types';

export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const filters = {
      courseId: req.query.courseId as string,
      status: req.query.status as any,
      source: req.query.source as any,
      startDate: req.query.startDate
        ? new Date(req.query.startDate as string)
        : undefined,
      endDate: req.query.endDate
        ? new Date(req.query.endDate as string)
        : undefined,
    };

    const tasks = await taskService.getTasks(req.userId!, filters);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getTaskById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.userId!);
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: (error as Error).message });
  }
};

export const createTask = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const data: CreateTaskDto = req.body;
    // Convert dueDate string to Date object if needed
    if (data.dueDate && typeof data.dueDate === 'string') {
      data.dueDate = new Date(data.dueDate);
    }
    const task = await taskService.createTask(req.userId!, data);
    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};

export const updateTask = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const data: UpdateTaskDto = req.body;
    const task = await taskService.updateTask(req.params.id, req.userId!, data);
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const deleteTask = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await taskService.deleteTask(req.params.id, req.userId!);
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const getDashboardStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const stats = await taskService.getDashboardStats(req.userId!);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const syncCanvasTasks = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await taskService.syncCanvasTasks(req.userId!);
    res.json(result);
  } catch (error) {
    console.error('Sync Canvas error:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};

export const clearCanvasTasks = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await taskService.clearCanvasTasks(req.userId!);
    res.json(result);
  } catch (error) {
    console.error('Clear Canvas tasks error:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};
