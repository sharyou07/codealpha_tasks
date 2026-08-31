export type UserRole = 'USER' | 'ORGANIZER' | 'ADMIN';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt?: string;
}

export type EventStatus = 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  location: string;
  organizer: {
    _id: string;
    name: string;
    email: string;
    role?: UserRole;
  } | string;
  capacity: number;
  registrationCount: number;
  availableSeats?: number;
  image?: string;
  status: EventStatus;
  createdAt: string;
  updatedAt?: string;
  isRegistered?: boolean;
  registrationStatus?: 'REGISTERED' | 'CANCELLED' | null;
  registrationId?: string | null;
}

export type RegistrationStatus = 'REGISTERED' | 'CANCELLED';

export interface RegistrationItem {
  _id: string;
  user: User | string;
  event: EventItem;
  registrationDate: string;
  status: RegistrationStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  errors?: any;
}

export interface AuthResponseData {
  user: User;
  token: string;
}

export interface OrganizerStats {
  totalEvents: number;
  upcomingEvents: number;
  totalRegistrations: number;
  availableSeats: number;
  cancelledEvents: number;
}

export interface EventFilterParams {
  search?: string;
  category?: string;
  date?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
