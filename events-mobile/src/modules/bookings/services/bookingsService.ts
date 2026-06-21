import { Booking } from '../models/Booking';
import { Participant } from '../../events/models/Event';
import { apiRequest } from '../../../common/api/apiClient';
import { ApiBooking } from '../../../common/api/apiTypes';
import { mapApiBooking, mapApiParticipant } from '../../../common/mappers/apiMappers';

export const bookingsService = {
  async getBookings(): Promise<Booking[]> {
    const bookings = await apiRequest<ApiBooking[]>('/api/bookings');
    return bookings.map(mapApiBooking);
  },

  async getParticipants(eventId: string): Promise<Participant[]> {
    const participants = await apiRequest<ApiBooking[]>(`/api/events/${eventId}/participants`);
    return participants.map(mapApiParticipant);
  },

  async approveParticipant(eventId: string, bookingId: string): Promise<Participant[]> {
    await apiRequest<ApiBooking>(
      `/api/events/${eventId}/participants/${bookingId}/approve`,
      { method: 'PATCH' },
    );
    return this.getParticipants(eventId);
  },

  async rejectParticipant(eventId: string, bookingId: string): Promise<Participant[]> {
    await apiRequest<ApiBooking>(
      `/api/events/${eventId}/participants/${bookingId}/reject`,
      { method: 'PATCH' },
    );
    return this.getParticipants(eventId);
  },

  async cancelParticipation(bookingId: string): Promise<Booking> {
    const booking = await apiRequest<ApiBooking>(`/api/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
    });
    return mapApiBooking(booking);
  },
};
