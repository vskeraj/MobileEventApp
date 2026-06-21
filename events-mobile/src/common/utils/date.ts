export function formatEventDate(startsAt: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(startsAt));
}

export function formatEventTime(startsAt: string) {
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(startsAt));
}

export function isWithinDays(startsAt: string, days: number) {
  const eventTime = new Date(startsAt).getTime();
  const now = Date.now();
  return eventTime >= now && eventTime <= now + days * 24 * 60 * 60 * 1000;
}

export function sortByStartDate<T extends { startsAt: string }>(items: T[]) {
  return [...items].sort(
    (first, second) =>
      new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime(),
  );
}
