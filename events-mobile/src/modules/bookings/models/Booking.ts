export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'declined';

export interface Booking {
  id: string;
  eventId: string;
  eventTitle: string;
  description: string;
  hostName: string;
  startsAt: string;
  date: string;
  time: string;
  location: string;
  status: BookingStatus;
  reminderScheduled: boolean;
}
