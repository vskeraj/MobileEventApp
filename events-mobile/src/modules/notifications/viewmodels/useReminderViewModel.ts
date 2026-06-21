import { useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { notificationService } from '../services/notificationService';

export function useReminderViewModel(eventId: string, startsAt: string) {
  const reminders = useAppStore((state) => state.reminders);
  const setReminders = useAppStore((state) => state.setReminders);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const reminder = reminders.find((item) => item.eventId === eventId);

  async function toggleReminder() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      let nextReminder;
      if (reminder) {
        await notificationService.cancelEventReminder(eventId, reminder.notificationId);
        setSuccess('Local reminder cancelled.');
      } else {
        nextReminder = await notificationService.scheduleEventReminder(eventId, startsAt);
        setSuccess('Local reminder scheduled.');
      }
      const next = reminder
        ? reminders.filter((item) => item.eventId !== eventId)
        : nextReminder
          ? [nextReminder, ...reminders]
          : reminders;
      setReminders(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update reminder.');
    } finally {
      setLoading(false);
    }
  }

  return {
    reminder,
    loading,
    error,
    success,
    toggleReminder,
  };
}
