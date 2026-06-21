import { HostedEvent, EventFormValues } from '../models/Event';
import { apiRequest } from '../../../common/api/apiClient';
import { ApiEvent, InviteResponseDto } from '../../../common/api/apiTypes';
import { mapApiEvent, mapInviteResponse } from '../../../common/mappers/apiMappers';

export const eventsService = {
  async getEvents(): Promise<HostedEvent[]> {
    const events = await apiRequest<ApiEvent[]>('/api/events');
    return events.map((event) => mapApiEvent(event));
  },

  async getHostedEvents(): Promise<HostedEvent[]> {
    const events = await apiRequest<ApiEvent[]>('/api/events/hosted');
    return events.map((event) => mapApiEvent(event));
  },

  async createEvent(values: EventFormValues): Promise<HostedEvent> {
    const event = await apiRequest<ApiEvent>('/api/events', {
      method: 'POST',
      body: values,
    });
    return mapApiEvent(event);
  },

  async getEventById(id: string): Promise<HostedEvent> {
    const event = await apiRequest<ApiEvent>(`/api/events/${id}`);
    return mapApiEvent(event);
  },

  async updateEvent(id: string, values: EventFormValues): Promise<HostedEvent> {
    const event = await apiRequest<ApiEvent>(`/api/events/${id}`, {
      method: 'PATCH',
      body: values,
    });
    return mapApiEvent(event);
  },

  async deleteEvent(id: string): Promise<{ id: string }> {
    await apiRequest<unknown>(`/api/events/${id}`, { method: 'DELETE' });
    return { id };
  },

  async createInvite(eventId: string) {
    const response = await apiRequest<InviteResponseDto>(`/api/events/${eventId}/invite`, {
      method: 'POST',
    });
    return mapInviteResponse(response);
  },
};
