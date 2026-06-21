import { useCallback, useEffect, useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { sortByStartDate } from '../../../common/utils/date';
import { HostedEvent } from '../models/Event';
import { eventsService } from '../services/eventsService';

export function useEventsViewModel() {
  const hostedEvents = useAppStore((state) => state.hostedEvents);
  const setHostedEvents = useAppStore((state) => state.setHostedEvents);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const events = await eventsService.getHostedEvents();
      setHostedEvents(sortByStartDate(events));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load events.');
    } finally {
      setLoading(false);
    }
  }, [setHostedEvents]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  return {
    events: hostedEvents,
    loading,
    error,
    refresh: loadEvents,
  };
}

export function getAttendeeCounts(event: HostedEvent) {
  return {
    pending: event.participants.filter((participant) => participant.status === 'pending').length,
    approved: event.participants.filter((participant) => participant.status === 'approved').length,
    rejected: event.participants.filter((participant) => participant.status === 'rejected').length,
  };
}
