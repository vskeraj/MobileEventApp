import {
  ApiBooking,
  ApiEvent,
  ApiUser,
  InvitePreviewDto,
  InviteResponseDto,
} from '../api/apiTypes';
import * as Linking from 'expo-linking';
import { User } from '../../modules/auth/models/User';
import { Booking } from '../../modules/bookings/models/Booking';
import { HostedEvent, InviteLink, Participant } from '../../modules/events/models/Event';
import { InviteDetails } from '../../modules/invite/models/Invite';

export function mapApiUser(user: ApiUser, notificationsEnabled = true): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: 'host',
    notificationsEnabled,
  };
}

export function mapApiEvent(event: ApiEvent, hostName = event.host?.name ?? 'Current host'): HostedEvent {
  return {
    id: event.id,
    hostId: event.hostId,
    hostName,
    title: event.title,
    description: event.description ?? '',
    date: event.date,
    time: event.time,
    startsAt: makeStartsAt(event.date, event.time),
    location: event.location,
    inviteLink: event.inviteCode ? makeInviteLink(event.inviteCode, event.createdAt) : undefined,
    participants: [],
  };
}

export function mapInviteResponse(response: InviteResponseDto): InviteLink {
  return {
    code: response.inviteCode,
    url: response.inviteLink,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
}

export function mapInvitePreview(response: InvitePreviewDto): InviteDetails {
  return {
    code: response.event.inviteCode ?? '',
    eventId: response.event.id,
    eventTitle: response.event.title,
    description: response.event.description ?? '',
    hostName: response.host.name,
    startsAt: makeStartsAt(response.event.date, response.event.time),
    date: response.event.date,
    time: response.event.time,
    location: response.event.location,
    status: 'active',
  };
}

export function mapApiBooking(booking: ApiBooking): Booking {
  const event = booking.event;
  return {
    id: booking.id,
    eventId: booking.eventId,
    eventTitle: event?.title ?? 'Event',
    description: event?.description ?? '',
    hostName: event?.host?.name ?? event?.hostName ?? 'Host',
    startsAt: makeStartsAt(event?.date ?? '', event?.time ?? ''),
    date: event?.date ?? '',
    time: event?.time ?? '',
    location: event?.location ?? '',
    status: booking.status,
    reminderScheduled: false,
  };
}

export function mapApiParticipant(booking: ApiBooking): Participant {
  return {
    id: booking.id,
    userId: booking.userId,
    name: booking.user?.name ?? `Guest ${booking.userId.slice(0, 6)}`,
    email: booking.user?.email ?? 'Email unavailable',
    status: booking.status === 'declined' ? 'rejected' : booking.status,
    requestedAt: booking.createdAt ?? booking.updatedAt ?? new Date().toISOString(),
  };
}

function makeInviteLink(code: string, createdAt?: string): InviteLink {
  const encodedCode = encodeURIComponent(code);

  return {
    code,
    url: Linking.createURL(`/invite/${encodedCode}`),
    isActive: true,
    createdAt: createdAt ?? new Date().toISOString(),
  };
}

function makeStartsAt(date: string, time: string) {
  if (!date || !time) {
    return new Date().toISOString();
  }

  return `${date}T${time}:00`;
}
