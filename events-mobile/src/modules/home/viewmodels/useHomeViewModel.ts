import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { isWithinDays, sortByStartDate } from '../../../common/utils/date';
import { bookingsService } from '../../bookings/services/bookingsService';
import { eventsService } from '../../events/services/eventsService';

export function useHomeViewModel() {
  const session = useAppStore((state) => state.session);
  const setHostedEvents = useAppStore((state) => state.setHostedEvents);
  const setBookings = useAppStore((state) => state.setBookings);
  const hostedEvents = useAppStore((state) => state.hostedEvents);
  const bookings = useAppStore((state) => state.bookings);
  const reminders = useAppStore((state) => state.reminders);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHomeData = useCallback(async () => {
    if (!session) {
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [eventsResponse, bookingsResponse] = await Promise.all([
        eventsService.getHostedEvents(),
        bookingsService.getBookings(),
      ]);
      setHostedEvents(sortByStartDate(eventsResponse));
      setBookings(sortByStartDate(bookingsResponse));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load home data.');
    } finally {
      setLoading(false);
    }
  }, [session, setBookings, setHostedEvents]);

  useEffect(() => {
    void loadHomeData();
  }, [loadHomeData]);

  return useMemo(() => {
    const upcomingHosted = hostedEvents.filter((event) => isWithinDays(event.startsAt, 30));
    const upcomingBookings = bookings.filter((booking) => isWithinDays(booking.startsAt, 30));
    const pendingApprovals = hostedEvents.flatMap((event) =>
      event.participants
        .filter((participant) => participant.status === 'pending')
        .map((participant) => ({ ...participant, eventTitle: event.title, eventId: event.id })),
    );

    return {
      user: session?.user,
      stats: {
        hosted: hostedEvents.length,
        joined: bookings.filter((booking) => booking.status === 'approved').length,
        pendingApprovals: pendingApprovals.length,
        upcomingWithinSevenDays: [
          ...hostedEvents,
          ...bookings,
        ].filter((item) => isWithinDays(item.startsAt, 7)).length,
      },
      upcomingEvents: sortByStartDate([...upcomingHosted, ...upcomingBookings]).slice(0, 4),
      pendingApprovals: pendingApprovals.slice(0, 4),
      reminders: reminders.slice(0, 3),
      loading,
      error,
      refresh: loadHomeData,
    };
  }, [bookings, error, hostedEvents, loadHomeData, loading, reminders, session?.user]);
}
