import { useEffect, useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { EventFormValues } from '../models/Event';
import { eventsService } from '../services/eventsService';

const emptyValues: EventFormValues = {
  title: '',
  description: '',
  date: '2026-06-30',
  time: '18:00',
  location: '',
};

export function useEventFormViewModel(eventId?: string) {
  const setHostedEvents = useAppStore((state) => state.setHostedEvents);
  const [values, setValues] = useState<EventFormValues>(emptyValues);
  const [loading, setLoading] = useState(Boolean(eventId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadEvent() {
      if (!eventId) {
        return;
      }

      setLoading(true);
      setError('');
      try {
        const event = await eventsService.getEventById(eventId);
        setValues({
          title: event.title,
          description: event.description,
          date: event.date,
          time: event.time,
          location: event.location,
        });
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Unable to load event.');
      } finally {
        setLoading(false);
      }
    }

    void loadEvent();
  }, [eventId]);

  function updateField(field: keyof EventFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function save() {
    if (!values.title || !values.date || !values.time || !values.location) {
      setError('Title, date, time, and location are required.');
      return false;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      if (eventId) {
        await eventsService.updateEvent(eventId, values);
      } else {
        await eventsService.createEvent(values);
      }
      const hostedEvents = await eventsService.getHostedEvents();
      setHostedEvents(hostedEvents);
      setSuccess(eventId ? 'Event updated.' : 'Event created.');
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save event.');
      return false;
    } finally {
      setSaving(false);
    }
  }

  return {
    values,
    loading,
    saving,
    error,
    success,
    updateField,
    save,
  };
}
