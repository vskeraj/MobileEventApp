import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { sortByStartDate } from '../../../common/utils/date';
import { Booking, BookingStatus } from '../models/Booking';
import { bookingsService } from '../services/bookingsService';
import { notificationService } from '../../notifications/services/notificationService';

export const bookingFilters: BookingStatus[] = ['pending', 'approved', 'rejected', 'declined'];

export function useBookingsViewModel() {
  const bookings = useAppStore((state) => state.bookings);
  const setBookings = useAppStore((state) => state.setBookings);
  const [filter, setFilter] = useState<BookingStatus>('pending');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await bookingsService.getBookings();
      setBookings(sortByStartDate(response));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [setBookings]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const filteredBookings = useMemo(
    () => bookings.filter((booking) => booking.status === filter),
    [bookings, filter],
  );

  return {
    bookings,
    filteredBookings,
    filter,
    filters: bookingFilters,
    loading,
    error,
    setFilter,
    refresh: loadBookings,
  };
}

export function useBookingDetailsViewModel(bookingId: string) {
  const bookings = useAppStore((state) => state.bookings);
  const setBookings = useAppStore((state) => state.setBookings);
  const reminders = useAppStore((state) => state.reminders);
  const setReminders = useAppStore((state) => state.setReminders);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const booking = bookings.find((item) => item.id === bookingId);

  async function cancelParticipation() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const cancelledBooking = await bookingsService.cancelParticipation(bookingId);
      const nextBookings = bookings.map((item) =>
        item.id === bookingId ? cancelledBooking : item,
      );
      const existingReminder = reminders.find(
        (item) => item.eventId === cancelledBooking.eventId,
      );
      if (existingReminder) {
        await notificationService.cancelEventReminder(
          cancelledBooking.eventId,
          existingReminder.notificationId,
        );
      }
      setBookings(sortByStartDate(nextBookings));
      setReminders(reminders.filter((item) => item.eventId !== cancelledBooking.eventId));
      setSuccess('Participation cancelled.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to cancel participation.');
    } finally {
      setLoading(false);
    }
  }

  return {
    booking,
    loading,
    error,
    success,
    cancelParticipation,
  };
}
