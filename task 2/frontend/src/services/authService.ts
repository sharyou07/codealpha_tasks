import api from './api';
import { ApiResponse, AuthResponseData, User } from '../types';

export const authService = {
  async register(data: { name: string; email: string; password: string; role?: string }): Promise<AuthResponseData> {
    const response = await api.post<ApiResponse<AuthResponseData>>('/auth/register', data);
    return response.data.data;
  },

  async login(data: { email: string; password: string }): Promise<AuthResponseData> {
    const response = await api.post<ApiResponse<AuthResponseData>>('/auth/login', data);
    return response.data.data;
  },

  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<{ user: User }>>('/auth/me');
    return response.data.data.user;
  }
};
