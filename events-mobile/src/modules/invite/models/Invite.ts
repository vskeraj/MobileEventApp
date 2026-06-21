export interface InviteDetails {
  code: string;
  eventId: string;
  eventTitle: string;
  description: string;
  hostName: string;
  startsAt: string;
  date: string;
  time: string;
  location: string;
  status: 'active' | 'expired';
}
