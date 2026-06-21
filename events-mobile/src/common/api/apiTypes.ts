import { BookingStatus } from '../../modules/bookings/models/Booking';

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponseDto {
  user: ApiUser;
  token: string;
}

export interface ApiEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  hostId: string;
  host?: ApiUser;
  inviteCode?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface InviteResponseDto {
  inviteCode: string;
  inviteLink: string;
}

export interface InvitePreviewDto {
  event: ApiEvent;
  host: ApiUser;
}

export interface ApiBooking {
  id: string;
  eventId: string;
  userId: string;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
  event?: {
    id: string;
    title: string;
    description?: string;
    date: string;
    time: string;
    location: string;
    hostName?: string;
    host?: ApiUser;
  };
  user?: ApiUser;
}
