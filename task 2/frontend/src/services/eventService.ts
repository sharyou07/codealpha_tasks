import api from './api';
import { ApiResponse, EventItem, EventFilterParams } from '../types';

export const eventService = {
  async getEvents(params?: EventFilterParams): Promise<{ events: EventItem[]; pagination: any }> {
    const response = await api.get<ApiResponse<{ events: EventItem[]; pagination: any }>>('/events', {
      params
    });
    return response.data.data;
  },

  async getEvent(id: string): Promise<EventItem> {
    const response = await api.get<ApiResponse<EventItem>>(`/events/${id}`);
    return response.data.data;
  },

  async createEvent(eventData: Partial<EventItem>): Promise<EventItem> {
    const response = await api.post<ApiResponse<{ event: EventItem }>>('/events', eventData);
    return response.data.data.event;
  },

  async updateEvent(id: string, eventData: Partial<EventItem>): Promise<EventItem> {
    const response = await api.put<ApiResponse<{ event: EventItem }>>(`/events/${id}`, eventData);
    return response.data.data.event;
  },

  async deleteEvent(id: string): Promise<{ event: EventItem }> {
    const response = await api.delete<ApiResponse<{ event: EventItem }>>(`/events/${id}`);
    return response.data.data;
  }
};
