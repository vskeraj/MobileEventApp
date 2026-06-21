export type ParticipantStatus = 'pending' | 'approved' | 'rejected';

export interface Participant {
  id: string;
  userId: string;
  name: string;
  email: string;
  status: ParticipantStatus;
  requestedAt: string;
}

export interface InviteLink {
  code: string;
  url: string;
  isActive: boolean;
  createdAt: string;
}

export interface EventFormValues {
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
}

export interface HostedEvent extends EventFormValues {
  id: string;
  hostId: string;
  hostName: string;
  startsAt: string;
  inviteLink?: InviteLink;
  participants: Participant[];
}
