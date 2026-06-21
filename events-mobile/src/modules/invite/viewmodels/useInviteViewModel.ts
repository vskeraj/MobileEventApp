import { useCallback, useEffect, useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { bookingsService } from '../../bookings/services/bookingsService';
import { InviteDetails } from '../models/Invite';
import { inviteService } from '../services/inviteService';

export function useInviteViewModel(code: string) {
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const setBookings = useAppStore((state) => state.setBookings);
  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadInvite = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await inviteService.getInviteByCode(code);
      setInvite(response);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load invite.');
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    void loadInvite();
  }, [loadInvite]);

  async function respond(response: 'accept' | 'decline') {
    if (!isAuthenticated) {
      setError('Login or register before responding to this invite.');
      return;
    }

    setActionLoading(response);
    setError('');
    setSuccess('');
    try {
      if (response === 'accept') {
        await inviteService.acceptInvite(code);
        setSuccess('Request sent to the host.');
      } else {
        await inviteService.declineInvite(code);
        setSuccess('Invite declined.');
      }
      const bookings = await bookingsService.getBookings();
      setBookings(bookings);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update invite.');
    } finally {
      setActionLoading('');
    }
  }

  return {
    invite,
    loading,
    actionLoading,
    error,
    success,
    isAuthenticated,
    refresh: loadInvite,
    accept: () => respond('accept'),
    decline: () => respond('decline'),
  };
}
