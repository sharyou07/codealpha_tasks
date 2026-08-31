import api from './api';
import { ApiResponse, RegistrationItem } from '../types';

export interface MyRegistrationsResponse {
  upcoming: RegistrationItem[];
  past: RegistrationItem[];
  cancelled: RegistrationItem[];
  total: number;
}

export const registrationService = {
  async register(eventId: string): Promise<RegistrationItem> {
    const response = await api.post<ApiResponse<{ registration: RegistrationItem }>>(
      `/events/${eventId}/register`
    );
    return response.data.data.registration;
  },

  async cancel(eventId: string): Promise<RegistrationItem> {
    const response = await api.delete<ApiResponse<{ registration: RegistrationItem }>>(
      `/events/${eventId}/register`
    );
    return response.data.data.registration;
  },

  async getMyRegistrations(): Promise<MyRegistrationsResponse> {
    const response = await api.get<ApiResponse<MyRegistrationsResponse>>('/registrations/my');
    return response.data.data;
  },

  async getStatus(eventId: string): Promise<{ registered: boolean; status: string | null; registration: any }> {
    const response = await api.get<ApiResponse<{ registered: boolean; status: string | null; registration: any }>>(
      `/events/${eventId}/registration-status`
    );
    return response.data.data;
  }
};
