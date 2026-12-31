export interface NewYearCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Count down to midnight at the end of 2026 in the viewer's local timezone. */
export function getCountdownTo2027(now: Date): NewYearCountdown | null {
  const newYearMidnight = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
  const millisecondsLeft = newYearMidnight - now.getTime();

  if (millisecondsLeft <= 0) return null;

  const totalSeconds = Math.ceil(millisecondsLeft / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}
