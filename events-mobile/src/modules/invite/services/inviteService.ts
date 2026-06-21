import { Booking } from '../../bookings/models/Booking';
import { InviteDetails } from '../models/Invite';
import { apiRequest } from '../../../common/api/apiClient';
import { ApiBooking, InvitePreviewDto } from '../../../common/api/apiTypes';
import { mapApiBooking, mapInvitePreview } from '../../../common/mappers/apiMappers';

export const inviteService = {
  async getInviteByCode(code: string): Promise<InviteDetails> {
    const response = await apiRequest<InvitePreviewDto>(`/api/invites/${code}`, {
      auth: false,
    });
    return mapInvitePreview(response);
  },

  async acceptInvite(code: string): Promise<Booking> {
    const booking = await apiRequest<ApiBooking>(`/api/invites/${code}/accept`, {
      method: 'POST',
    });
    return mapApiBooking(booking);
  },

  async declineInvite(code: string): Promise<Booking> {
    const booking = await apiRequest<ApiBooking>(`/api/invites/${code}/decline`, {
      method: 'POST',
    });
    return mapApiBooking(booking);
  },
};
