const MINUTE_MS = 60_000;

export const toDate = (value?: string | null): Date | undefined =>
  value ? new Date(value) : undefined;

export const minutesBetween = (from: Date, to: Date): number =>
  Math.ceil((to.getTime() - from.getTime()) / MINUTE_MS);

export const minutesUntil = (date: Date): number => minutesBetween(new Date(), date);
