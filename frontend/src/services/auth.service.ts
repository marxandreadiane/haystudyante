import api from './api';
import { LoginDto, RegisterDto, AuthResponse } from '../types/auth';

export const authService = {
  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  async updateCanvasToken(canvasToken: string): Promise<void> {
    await api.post('/auth/canvas-token', { canvasToken });
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
