import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { HostedEvent, Participant, ParticipantStatus } from '../models/Event';
import { eventsService } from '../services/eventsService';
import { bookingsService } from '../../bookings/services/bookingsService';
import { notificationService } from '../../notifications/services/notificationService';

export function useManageEventViewModel(eventId: string) {
  const setHostedEvents = useAppStore((state) => state.setHostedEvents);
  const [event, setEvent] = useState<HostedEvent | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const nextEvent = await eventsService.getEventById(eventId);
      const nextParticipants = await bookingsService.getParticipants(eventId);
      setParticipants(nextParticipants);
      setEvent({ ...nextEvent, participants: nextParticipants });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load event.');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  const groupedParticipants = useMemo(
    () => ({
      pending: event?.participants.filter((participant) => participant.status === 'pending') ?? [],
      approved:
        event?.participants.filter((participant) => participant.status === 'approved') ?? [],
      rejected:
        event?.participants.filter((participant) => participant.status === 'rejected') ?? [],
    }),
    [event],
  );

  async function refreshStore() {
    const hostedEvents = await eventsService.getHostedEvents();
    setHostedEvents(hostedEvents);
  }

  async function createInvite() {
    setActionLoading('invite');
    setError('');
    setSuccess('');
    try {
      await eventsService.createInvite(eventId);
      await loadEvent();
      await refreshStore();
      setSuccess('Invite link is ready.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to create invite.');
    } finally {
      setActionLoading('');
    }
  }

  async function updateParticipant(bookingId: string, status: Exclude<ParticipantStatus, 'pending'>) {
    setActionLoading(bookingId);
    setError('');
    setSuccess('');
    try {
      if (status === 'approved') {
        const nextParticipants = await bookingsService.approveParticipant(eventId, bookingId);
        setParticipants(nextParticipants);
      } else {
        const nextParticipants = await bookingsService.rejectParticipant(eventId, bookingId);
        setParticipants(nextParticipants);
      }
      await loadEvent();
      await refreshStore();
      setSuccess(`Participant ${status}.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update participant.');
    } finally {
      setActionLoading('');
    }
  }

  async function deleteEvent() {
    setActionLoading('delete');
    setError('');
    try {
      await eventsService.deleteEvent(eventId);
      await refreshStore();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to delete event.');
      return false;
    } finally {
      setActionLoading('');
    }
  }

  async function sendReminder() {
    setActionLoading('send-reminder');
    setError('');
    setSuccess('');
    try {
      await notificationService.sendEventReminder(eventId);
      setSuccess('Reminder sent to approved participants.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to send reminder.');
    } finally {
      setActionLoading('');
    }
  }

  return {
    event,
    participants,
    groupedParticipants,
    loading,
    actionLoading,
    error,
    success,
    refresh: loadEvent,
    createInvite,
    updateParticipant,
    deleteEvent,
    sendReminder,
  };
}
