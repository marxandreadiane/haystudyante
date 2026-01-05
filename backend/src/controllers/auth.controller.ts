import { Request, Response } from 'express';
import authService from '../services/auth.service';
import { LoginDto, RegisterDto } from '../types/auth.types';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const data: RegisterDto = req.body;
    const result = await authService.register(data);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const data: LoginDto = req.body;
    const result = await authService.login(data);
    res.json(result);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
};

export const updateCanvasToken = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { canvasToken } = req.body;
    console.log('Updating canvas token for user:', req.userId);
    await authService.updateCanvasToken(req.userId!, canvasToken);
    res.json({ message: 'Canvas token updated successfully' });
  } catch (error) {
    console.error('Update canvas token error:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};
