import api from './api';
import { ApiResponse, EventItem, OrganizerStats, RegistrationItem } from '../types';

export interface OrganizerDashboardData {
  stats: OrganizerStats;
  recentRegistrations: RegistrationItem[];
}

export interface EventRegistrationsData {
  event: {
    _id: string;
    title: string;
    date: string;
    venue: string;
    capacity: number;
    registrationCount: number;
    availableSeats: number;
  };
  registrations: RegistrationItem[];
  total: number;
}

export const organizerService = {
  async getDashboard(): Promise<OrganizerDashboardData> {
    const response = await api.get<ApiResponse<OrganizerDashboardData>>('/organizer/dashboard');
    return response.data.data;
  },

  async getMyEvents(): Promise<{ events: EventItem[]; total: number }> {
    const response = await api.get<ApiResponse<{ events: EventItem[]; total: number }>>('/organizer/events');
    return response.data.data;
  },

  async getEventRegistrations(eventId: string): Promise<EventRegistrationsData> {
    const response = await api.get<ApiResponse<EventRegistrationsData>>(
      `/organizer/events/${eventId}/registrations`
    );
    return response.data.data;
  },

  async getAdminDashboard(): Promise<any> {
    const response = await api.get<ApiResponse<any>>('/admin/dashboard');
    return response.data.data;
  }
};
